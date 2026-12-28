import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

dotenv.config();

test.describe.serial('FakeStore API CRUD Workflows', () => {
    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

    test('Product CRUD workflow @master @regression @e2e @api', async ({ request }) => {
        const createPayload = {
            title: 'Workflow Test Product',
            price: 79.99,
            description: 'Product for the complete CRUD workflow',
            category: 'electronics',
            image: 'https://example.com/workflow-product.jpg',
        };

        const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, {
            data: createPayload,
        });
        expect(createResponse.status()).toBe(201);
        const created = await createResponse.json();
        expect(created.id).toBeTruthy();

        const updatePayload = { ...createPayload, title: 'Updated Workflow Product', price: 89.99 };
        const updatePath = Routes.UPDATE_PRODUCT.replace('{id}', String(created.id));
        const updateResponse = await request.put(`${BASE_URL}${updatePath}`, { data: updatePayload });
        expect(updateResponse.status()).toBe(200);
        const updated = await updateResponse.json();
        expect(updated.id).toBe(created.id);
        expect(updated.title).toBe(updatePayload.title);
        expect(updated.price).toBe(updatePayload.price);

        const deletePath = Routes.DELETE_PRODUCT.replace('{id}', String(created.id));
        const deleteResponse = await request.delete(`${BASE_URL}${deletePath}`);
        expect(deleteResponse.status()).toBe(200);
        await deleteResponse.text();
    });

    test('User CRUD workflow @master @regression @e2e @api', async ({ request }) => {
        const createPayload = {
            email: 'workflow.user@example.com',
            username: 'workflow_user',
            password: 'WorkflowPass123!',
            name: { firstname: 'Workflow', lastname: 'User' },
            address: {
                city: 'Workflow City',
                street: 'Workflow Street',
                number: 300,
                zipcode: '30000',
                geolocation: { lat: '30.30', long: '40.40' },
            },
            phone: '1-555-0300',
        };

        const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, {
            data: createPayload,
        });
        expect(createResponse.status()).toBe(201);
        const created = await createResponse.json();
        expect(created.id).toBeTruthy();

        const updatePayload = {
            ...createPayload,
            email: 'updated.workflow.user@example.com',
            name: { firstname: 'Updated', lastname: 'Workflow' },
        };
        const updatePath = Routes.UPDATE_USER.replace('{id}', String(created.id));
        const updateResponse = await request.put(`${BASE_URL}${updatePath}`, { data: updatePayload });
        expect(updateResponse.status()).toBe(200);
        const updated = await updateResponse.json();
        if (updated.id !== undefined) {
            expect(updated.id).toBe(created.id);
        }
        if (updated.email !== undefined) {
            expect(updated.email).toBe(updatePayload.email);
        }
        if (updated.name !== undefined) {
            expect(updated.name).toEqual(updatePayload.name);
        }

        const deletePath = Routes.DELETE_USER.replace('{id}', String(created.id));
        const deleteResponse = await request.delete(`${BASE_URL}${deletePath}`);
        expect(deleteResponse.status()).toBe(200);
        await deleteResponse.text();
    });

    test('Cart CRUD workflow @master @regression @e2e @api', async ({ request }) => {
        const createPayload = {
            userId: 1,
            date: '2026-12-28',
            products: [
                { productId: 1, quantity: 2 },
                { productId: 2, quantity: 1 },
            ],
        };

        const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, {
            data: createPayload,
        });
        expect(createResponse.status()).toBe(201);
        const created = await createResponse.json();
        expect(created.id).toBeTruthy();
        expect(created.userId).toBe(createPayload.userId);
        expect(created.products).toEqual(createPayload.products);

        const updatePayload = {
            ...createPayload,
            products: [{ productId: 1, quantity: 8 }],
        };
        const updatePath = Routes.UPDATE_CART.replace('{id}', String(created.id));
        const updateResponse = await request.put(`${BASE_URL}${updatePath}`, { data: updatePayload });
        expect(updateResponse.status()).toBe(200);
        const updated = await updateResponse.json();
        expect(updated.id).toBe(created.id);
        expect(updated.products).toEqual(updatePayload.products);
        expect(updated.products[0].quantity).toBe(8);

        const deletePath = Routes.DELETE_CART.replace('{id}', String(created.id));
        const deleteResponse = await request.delete(`${BASE_URL}${deletePath}`);
        expect(deleteResponse.status()).toBe(200);
        await deleteResponse.text();
    });
});
