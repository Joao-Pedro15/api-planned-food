# API-PLANNED-FOOD
***This is a main API of the "Planned Food" ecosystem***

## Nutrient Calculation API

This API calculates micro and macronutrients for meals. It provides endpoints to analyze nutritional values and helps users plan balanced diets.

---

### Features
- Calculate macronutrients (carbohydrates, proteins, fats).
- Analyze micronutrients (vitamins, minerals).
- Generate nutritional summaries for custom meal plans.

---

### Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v20+ recommended)
- [TypeScript](https://www.typescriptlang.org/)
- A package manager like `npm` or `yarn`
- [NestJs](https://nestjs.com/)
- [Prisma](https://www.prisma.io/)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/nutrient-calculator-api.git
2. Install dependences:
   ```bash
   npm install
3. Create .ENV file:
   ```bash
   echo DATABASE_URL=databaseUrl > .env
   echo PORT=3000 >> .env
   echo NODE_ENV=development >> .env

4. Pull update database schema:
   ```bash
   npx prisma db pull
5. Run migration
   ```bash
   npx prisma migrate dev
6. Generate prisma client
   ```bash
    npx prisma generate
