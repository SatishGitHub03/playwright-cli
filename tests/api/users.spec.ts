import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import Ajv from 'ajv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('Users API Tests', () => {
    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const userId = 1;
    const limit = 5;

    test('GET - All users @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);
        expect(response.status()).toBe(200);

        const users = await response.json();
        expect(Array.isArray(users)).toBeTruthy();
        expect(users.length).toBeGreaterThan(0);
    });

    test('GET - User by ID @master @sanity @api', async ({ request }) => {
        const path = Routes.GET_USER_BY_ID.replace('{id}', String(userId));
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const user = await response.json();
        expect(user.id).toBe(userId);
        expect(typeof user.email).toBe('string');
        expect(typeof user.username).toBe('string');
        expect(typeof user.name).toBe('object');
    });

    test('GET - Users with limit @master @api', async ({ request }) => {
        const path = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(limit));
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const users = await response.json();
        expect(Array.isArray(users)).toBeTruthy();
        expect(users).toHaveLength(limit);
    });

    test('GET - Users sorted ascending @master @api', async ({ request }) => {
        const path = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const users = await response.json();
        const ids = users.map((user: { id: number }) => user.id);
        expect(ids).toEqual([...ids].sort((a, b) => a - b));
    });

    test('GET - Users sorted descending @master @api', async ({ request }) => {
        const path = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const users = await response.json();
        const ids = users.map((user: { id: number }) => user.id);
        expect(ids).toEqual([...ids].sort((a, b) => b - a));
    });

    test('POST - Create user @master @regression @api', async ({ request }) => {
        const payload = {
            email: 'api.user@example.com',
            username: 'api_user',
            password: 'ApiPass123!',
            name: { firstname: 'Api', lastname: 'User' },
            address: {
                city: 'Test City',
                street: 'Test Street',
                number: 100,
                zipcode: '12345',
                geolocation: { lat: '12.34', long: '56.78' },
            },
            phone: '1-555-0100',
        };
        const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });
        expect(response.status()).toBe(201);

        const created = await response.json();
        expect(created.id).toBeTruthy();
        if (created.email !== undefined) {
            expect(created.email).toBe(payload.email);
        }
        if (created.username !== undefined) {
            expect(created.username).toBe(payload.username);
        }
    });

    test('PUT - Update user @master @regression @api', async ({ request }) => {
        const payload = {
            email: 'updated.api.user@example.com',
            username: 'updated_api_user',
            password: 'UpdatedPass123!',
            name: { firstname: 'Updated', lastname: 'User' },
            address: {
                city: 'Updated City',
                street: 'Updated Street',
                number: 200,
                zipcode: '54321',
                geolocation: { lat: '21.43', long: '87.65' },
            },
            phone: '1-555-0200',
        };
        const path = Routes.UPDATE_USER.replace('{id}', String(userId));
        const response = await request.put(`${BASE_URL}${path}`, { data: payload });
        expect(response.status()).toBe(200);

        const updated = await response.json();
        if (updated.id !== undefined) {
            expect(updated.id).toBe(userId);
        }
        if (updated.email !== undefined) {
            expect(updated.email).toBe(payload.email);
        }
        if (updated.username !== undefined) {
            expect(updated.username).toBe(payload.username);
        }
    });

    test('DELETE - User @master @regression @api', async ({ request }) => {
        const path = Routes.DELETE_USER.replace('{id}', String(userId));
        const response = await request.delete(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);
        expect(await response.json()).toBeTruthy();
    });

    test('JSON Schema - User response @master @regression @api', async ({ request }) => {
        const path = Routes.GET_USER_BY_ID.replace('{id}', String(userId));
        const response = await request.get(`${BASE_URL}${path}`);
        expect(response.status()).toBe(200);

        const schema = DataProvider.readJson('./api/schemas/user_api_schema.json');
        const ajv = new Ajv({ allErrors: true });
        const validate = ajv.compile(schema);
        const valid = validate(await response.json());

        expect(valid, JSON.stringify(validate.errors)).toBeTruthy();
    });
});
