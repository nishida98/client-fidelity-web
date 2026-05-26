# Client Fidelity Web

Client Fidelity Web is an Angular application for small businesses that want to track customer purchases and reward loyal customers after a defined number of purchases.

The core idea is simple: every time a customer buys something, the business records that purchase. When the customer reaches the configured purchase count, they become eligible for a prize, discount, free product, or another loyalty reward.

## Project Goal

This application helps small businesses manage a basic customer loyalty program without relying on paper cards or manual tracking.

It is designed for businesses such as:

- Coffee shops offering a free drink after 10 purchases
- Bakeries rewarding frequent customers
- Small stores tracking repeat purchases
- Service businesses giving discounts after a number of visits

## Planned Features

- Register customers
- Record customer purchases
- Track how many purchases each customer has made
- Configure the number of purchases required for a reward
- Mark customers as eligible for a prize
- Reset or continue the purchase count after a reward is redeemed
- Provide REST endpoints for managing customers, purchases, and rewards

## Main Concepts

### Customers

Customers represent the people enrolled in the loyalty program. Each customer should have enough identifying information for the business to find and manage their purchase history.

### Purchases

Purchases are recorded whenever a customer buys something or completes a qualifying visit. Each purchase increases the customer's progress toward the configured reward threshold.

### Rewards

Rewards define what the customer receives after reaching the required purchase count. Examples include a free product, percentage discount, fixed-value discount, or custom prize.

## Planned REST API

The backend API is expected to expose endpoints for:

- Customer management
- Purchase registration
- Loyalty progress tracking
- Reward configuration
- Reward eligibility and redemption

Example resource areas:

```txt
/api/customers
/api/purchases
/api/rewards
```

## Tech Stack

- Angular 21
- TypeScript
- npm
- Vitest for unit tests

## Getting Started

Install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm run start
```

Open the application at:

```txt
http://localhost:4200/
```

## Available Scripts

Build the application:

```bash
npm run build
```

Run unit tests:

```bash
npm run test
```

Run a development build in watch mode:

```bash
npm run watch
```

## Project Status

This project is in the initial setup phase. The current frontend was generated with Angular CLI, and the loyalty program features are planned for implementation.
