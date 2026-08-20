
import swaggerJSDoc from "swagger-jsdoc";

const swaggerOptions: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "E-Commerce REST API",
      version: "1.0.0",
      description:
        "REST API for an e-commerce application built with Node.js, Express, MongoDB and JWT authentication.",
    },

    servers: [
      {
        url: "http://localhost:5000",
        description: "Local development server",
      },
    ],

    tags: [
      {
        name: "Authentication",
        description: "User authentication APIs",
      },
      {
        name: "Users",
        description: "User management APIs",
      },
      {
        name: "Categories",
        description: "Category management APIs",
      },
      {
        name: "Products",
        description: "Product management APIs",
      },
      {
        name: "Orders",
        description: "Order management APIs",
      },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        AuthenticatedUser: {
          type: "object",
          properties: {
            id: {
              type: "string",
              description: "User ID",
              example: "60d5ec49f1b2c72b9c8e4d3a",
            },
            name: {
              type: "string",
              example: "John Doe",
            },
            email: {
              type: "string",
              format: "email",
              example: "john@example.com",
            },
            role: {
              type: "string",
              enum: ["admin", "customer"],
              example: "customer",
            },
            isActive: {
              type: "boolean",
              example: true,
            },
          },
        },
        User: {
          type: "object",
          properties: {
            _id: {
              type: "string",
              description: "MongoDB ObjectId",
              example: "60d5ec49f1b2c72b9c8e4d3a",
            },
            name: {
              type: "string",
              example: "John Doe",
            },
            email: {
              type: "string",
              format: "email",
              example: "john@example.com",
            },
            role: {
              type: "string",
              enum: ["admin", "customer"],
              example: "customer",
            },
            isActive: {
              type: "boolean",
              example: true,
            },
            createdAt: {
              type: "string",
              format: "date-time",
              example: "2025-01-15T10:30:00.000Z",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
              example: "2025-01-15T10:30:00.000Z",
            },
          },
        },
        Category: {
          type: "object",
          properties: {
            _id: {
              type: "string",
              description: "MongoDB ObjectId",
              example: "60d5ec49f1b2c72b9c8e4d3a",
            },
            name: {
              type: "string",
              example: "Electronics",
            },
            slug: {
              type: "string",
              example: "electronics",
            },
            parentId: {
              type: "string",
              nullable: true,
              description:
                "MongoDB ObjectId of the parent category, or null for root categories",
              example: null,
            },
            createdAt: {
              type: "string",
              format: "date-time",
              example: "2025-01-15T10:30:00.000Z",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
              example: "2025-01-15T10:30:00.000Z",
            },
          },
        },
        CategoryTreeNode: {
          type: "object",
          properties: {
            _id: {
              type: "string",
              example: "60d5ec49f1b2c72b9c8e4d3a",
            },
            name: {
              type: "string",
              example: "Electronics",
            },
            slug: {
              type: "string",
              example: "electronics",
            },
            parentId: {
              type: "string",
              nullable: true,
              example: null,
            },
            children: {
              type: "array",
              items: {
                $ref: "#/components/schemas/CategoryTreeNode",
              },
            },
          },
        },
        Product: {
          type: "object",
          properties: {
            _id: {
              type: "string",
              description: "MongoDB ObjectId",
              example: "60d5ec49f1b2c72b9c8e4d3a",
            },
            name: {
              type: "string",
              example: "Wireless Bluetooth Headphones",
            },
            sku: {
              type: "string",
              example: "WBH-001",
            },
            description: {
              type: "string",
              nullable: true,
              example:
                "Premium noise-cancelling wireless headphones with 30-hour battery life.",
            },
            price: {
              type: "number",
              example: 149.99,
            },
            salePrice: {
              type: "number",
              nullable: true,
              example: 129.99,
            },
            stock: {
              type: "integer",
              example: 50,
            },
            category: {
              oneOf: [
                { type: "string", description: "Category ObjectId" },
                { $ref: "#/components/schemas/PopulatedCategory" },
              ],
            },
            status: {
              type: "string",
              enum: ["ACTIVE", "INACTIVE"],
              example: "ACTIVE",
            },
            createdAt: {
              type: "string",
              format: "date-time",
              example: "2025-01-15T10:30:00.000Z",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
              example: "2025-01-15T10:30:00.000Z",
            },
          },
        },
        PopulatedCategory: {
          type: "object",
          description: "Populated category fields when a product is returned with its category",
          properties: {
            _id: {
              type: "string",
              example: "60d5ec49f1b2c72b9c8e4d3a",
            },
            name: {
              type: "string",
              example: "Electronics",
            },
            slug: {
              type: "string",
              example: "electronics",
            },
            parentId: {
              type: "string",
              nullable: true,
              example: null,
            },
          },
        },
        OrderItem: {
          type: "object",
          properties: {
            product: {
              type: "string",
              description: "MongoDB ObjectId of the product",
              example: "60d5ec49f1b2c72b9c8e4d3a",
            },
            name: {
              type: "string",
              description: "Product name at time of order",
              example: "Wireless Bluetooth Headphones",
            },
            sku: {
              type: "string",
              description: "Product SKU at time of order",
              example: "WBH-001",
            },
            quantity: {
              type: "integer",
              minimum: 1,
              example: 2,
            },
            unitPrice: {
              type: "number",
              description: "Regular price at time of order",
              example: 149.99,
            },
            salePrice: {
              type: "number",
              nullable: true,
              description: "Sale price at time of order",
              example: 129.99,
            },
            totalPrice: {
              type: "number",
              description: "Total price for this item (selling price × quantity)",
              example: 259.98,
            },
          },
        },
        Order: {
          type: "object",
          properties: {
            _id: {
              type: "string",
              description: "MongoDB ObjectId",
              example: "60d5ec49f1b2c72b9c8e4d3a",
            },
            user: {
              type: "string",
              description: "MongoDB ObjectId of the user (or populated user object for admin endpoints)",
              example: "60d5ec49f1b2c72b9c8e4d3b",
            },
            items: {
              type: "array",
              items: {
                $ref: "#/components/schemas/OrderItem",
              },
            },
            subtotal: {
              type: "number",
              description: "Subtotal before any additional charges",
              example: 259.98,
            },
            total: {
              type: "number",
              description: "Total order amount",
              example: 259.98,
            },
            status: {
              type: "string",
              enum: [
                "PENDING",
                "CONFIRMED",
                "PROCESSING",
                "SHIPPED",
                "DELIVERED",
                "CANCELLED",
              ],
              example: "PENDING",
            },
            createdAt: {
              type: "string",
              format: "date-time",
              example: "2025-01-15T10:30:00.000Z",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
              example: "2025-01-15T10:30:00.000Z",
            },
          },
        },
        Pagination: {
          type: "object",
          properties: {
            page: {
              type: "integer",
              description: "Current page number",
              example: 1,
            },
            limit: {
              type: "integer",
              description: "Items per page",
              example: 20,
            },
            total: {
              type: "integer",
              description: "Total number of items",
              example: 100,
            },
            totalPages: {
              type: "integer",
              description: "Total number of pages",
              example: 5,
            },
            hasNextPage: {
              type: "boolean",
              example: true,
            },
            hasPreviousPage: {
              type: "boolean",
              example: false,
            },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            message: {
              type: "string",
              example: "An error occurred",
            },
            code: {
              type: "string",
              description: "Machine-readable error code",
              example: "ERROR_CODE",
            },
          },
        },
        ValidationErrorResponse: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            message: {
              type: "string",
              example: "Validation failed",
            },
            code: {
              type: "string",
              example: "VALIDATION_ERROR",
            },
            errors: {
              type: "object",
              description: "Field-level validation errors",
              additionalProperties: {
                type: "array",
                items: {
                  type: "string",
                },
              },
              example: {
                email: ["Invalid email address"],
                password: ["Password must contain at least 8 characters"],
              },
            },
          },
        },
      },
    },
  },

  apis: [
    "./src/modules/**/*.routes.ts",
    "./src/routes/**/*.ts",

    "./dist/src/modules/**/*.routes.js",
    "./dist/src/routes/**/*.js",
  ],
};

export const swaggerSpec = swaggerJSDoc(swaggerOptions);