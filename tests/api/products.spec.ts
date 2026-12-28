import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import Ajv from 'ajv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('Products API Tests', () => {
    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const productId = 1;
    const limit = 5;
    const category = 'electronics';

    test('GET - All products @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length).toBeGreaterThan(0);

        for (const product of products) {
            expect(typeof product.id).toBe('number');
            expect(typeof product.title).toBe('string');
            expect(typeof product.price).toBe('number');
            expect(typeof product.category).toBe('string');
            expect(typeof product.image).toBe('string');
        }
    });

    test('GET - Product by ID @master @sanity @api', async ({ request }) => {
        const path = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(productId));
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const product = await response.json();
        expect(product.id).toBe(productId);
        expect(typeof product.title).toBe('string');
        expect(typeof product.price).toBe('number');
        expect(typeof product.category).toBe('string');
        expect(typeof product.image).toBe('string');
    });

    test('GET - Products with limit @master @api', async ({ request }) => {
        const path = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(limit));
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        expect(products).toHaveLength(limit);
    });

    test('GET - Products sorted ascending @master @api', async ({ request }) => {
        const path = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        const ids = products.map((product: { id: number }) => product.id);
        expect(ids).toEqual([...ids].sort((a, b) => a - b));
    });

    test('GET - Products sorted descending @master @api', async ({ request }) => {
        const path = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        const ids = products.map((product: { id: number }) => product.id);
        expect(ids).toEqual([...ids].sort((a, b) => b - a));
    });

    test('GET - All product categories @master @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);
        expect(response.status()).toBe(200);

        const categories = await response.json();
        expect(Array.isArray(categories)).toBeTruthy();
        expect(categories.length).toBeGreaterThan(0);
    });

    test('GET - Products by category @master @api', async ({ request }) => {
        const path = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', category);
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length).toBeGreaterThan(0);
        for (const product of products) {
            expect(product.category).toBe(category);
        }
    });

    test('POST - Create product @master @regression @api', async ({ request }) => {
        const payload = {
            title: 'Automation Test Product',
            price: 49.99,
            description: 'Product created by the Playwright API suite',
            category: 'electronics',
            image: 'https://example.com/product.jpg',
        };
        const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });
        expect(response.status()).toBe(201);

        const created = await response.json();
        expect(created.id).toBeTruthy();
        expect(created.title).toBe(payload.title);
        expect(created.price).toBe(payload.price);
        expect(created.category).toBe(payload.category);
    });

    test('PUT - Update product @master @regression @api', async ({ request }) => {
        const payload = {
            title: 'Updated Automation Product',
            price: 59.99,
            description: 'Updated product description',
            category: 'electronics',
            image: 'https://example.com/updated-product.jpg',
        };
        const path = Routes.UPDATE_PRODUCT.replace('{id}', String(productId));
        const response = await request.put(`${BASE_URL}${path}`, { data: payload });
        expect(response.status()).toBe(200);

        const updated = await response.json();
        expect(updated.id).toBe(productId);
        expect(updated.title).toBe(payload.title);
        expect(updated.price).toBe(payload.price);
    });

    test('DELETE - Product @master @regression @api', async ({ request }) => {
        const path = Routes.DELETE_PRODUCT.replace('{id}', String(productId));
        const response = await request.delete(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);
        const body = await response.text();
        expect(body.length).toBeGreaterThanOrEqual(0);
    });

    test('JSON Schema - Product response @master @regression @api', async ({ request }) => {
        const path = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(productId));
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const schema = DataProvider.readJson('./api/schemas/product_api_schema.json');
        const ajv = new Ajv({ allErrors: true });
        const validate = ajv.compile(schema);
        const valid = validate(await response.json());

        expect(valid, JSON.stringify(validate.errors)).toBeTruthy();
    });
});
