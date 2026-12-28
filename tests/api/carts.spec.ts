import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import Ajv from 'ajv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('Carts API Tests', () => {
    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const cartId = 1;
    const userId = 1;
    const limit = 5;

    test('GET - All carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts.length).toBeGreaterThan(0);
    });

    test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
        const path = Routes.GET_CART_BY_ID.replace('{id}', String(cartId));
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const cart = await response.json();
        expect(cart.id).toBe(cartId);
        expect(Array.isArray(cart.products)).toBeTruthy();
    });

    test('GET - Carts by date range @master @api', async ({ request }) => {
        const startDate = '2019-12-01';
        const endDate = '2020-12-31';
        const path = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', startDate)
            .replace('{enddate}', endDate);
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        for (const cart of carts) {
            const date = new Date(cart.date);
            expect(date >= new Date(startDate)).toBeTruthy();
            expect(date <= new Date(endDate)).toBeTruthy();
        }
    });

    test('GET - User cart @master @api', async ({ request }) => {
        const path = Routes.GET_USER_CART.replace('{userId}', String(userId));
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        for (const cart of carts) {
            expect(cart.userId).toBe(userId);
        }
    });

    test('GET - Carts with limit @master @api', async ({ request }) => {
        const path = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(limit));
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts).toHaveLength(limit);
    });

    test('GET - Carts sorted ascending @master @api', async ({ request }) => {
        const path = Routes.GET_CARTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        const ids = carts.map((cart: { id: number }) => cart.id);
        expect(ids).toEqual([...ids].sort((a, b) => a - b));
    });

    test('GET - Carts sorted descending @master @api', async ({ request }) => {
        const path = Routes.GET_CARTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        const ids = carts.map((cart: { id: number }) => cart.id);
        expect(ids).toEqual([...ids].sort((a, b) => b - a));
    });

    test('POST - Create cart @master @regression @api', async ({ request }) => {
        const payload = {
            userId,
            date: '2026-12-28',
            products: [
                { productId: 1, quantity: 2 },
                { productId: 2, quantity: 3 },
            ],
        };
        const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });
        expect(response.status()).toBe(201);

        const created = await response.json();
        expect(created.id).toBeTruthy();
        expect(created.userId).toBe(payload.userId);
        expect(created.products).toEqual(payload.products);
    });

    test('PUT - Update cart @master @regression @api', async ({ request }) => {
        const payload = {
            userId,
            date: '2026-12-28',
            products: [{ productId: 1, quantity: 7 }],
        };
        const path = Routes.UPDATE_CART.replace('{id}', String(cartId));
        const response = await request.put(`${BASE_URL}${path}`, { data: payload });
        expect(response.status()).toBe(200);

        const updated = await response.json();
        expect(updated.id).toBe(cartId);
        expect(updated.userId).toBe(payload.userId);
        expect(updated.products).toEqual(payload.products);
    });

    test('DELETE - Cart @master @regression @api', async ({ request }) => {
        const path = Routes.DELETE_CART.replace('{id}', String(cartId));
        const response = await request.delete(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);
        const body = await response.text();
        expect(body.length).toBeGreaterThanOrEqual(0);
    });

    test('JSON Schema - Cart response @master @regression @api', async ({ request }) => {
        const path = Routes.GET_CART_BY_ID.replace('{id}', String(cartId));
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const schema = DataProvider.readJson('./api/schemas/cart_api_schema.json');
        const ajv = new Ajv({ allErrors: true });
        const validate = ajv.compile(schema);
        const valid = validate(await response.json());

        expect(valid, JSON.stringify(validate.errors)).toBeTruthy();
    });
});
