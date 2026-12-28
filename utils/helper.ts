
export class Helper {
    static generateCustomerRegistrationData() {
        const uniqueId = `${Date.now()}${Math.floor(Math.random() * 100000)}`;
        const firstNames = ['Aarav', 'Mia', 'Noah', 'Zoe', 'Liam', 'Ivy'];
        const lastNames = ['Sharma', 'Patel', 'Smith', 'Jones', 'Taylor', 'Brown'];
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        return {
            firstName,
            lastName,
            email: `customer${uniqueId}@example.com`,
            telephone: `1${uniqueId.slice(-9).padStart(9, '0')}`,
            password: `Pass${uniqueId}!`
        };
    }

    static convertPriceToNumber(price: string): number {
        return parseFloat(price.replace(/[^0-9.]/g, ''));
    }

    static getProductDetails() {
        return {
            productName: "MacBook",
            productQuantity: "1",
            totalPrice: "$602.00"
        }
    }

    static getLoginDetails() {
        return {
            email: "satish@xyz.com",
            password: "test@123"
        }
    }
}