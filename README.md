# AI Commerce System

A Node.js backend API for an AI-powered sustainable commerce platform that provides automated product categorization and B2B proposal generation using Google Gemini AI.

## Architecture

The system follows a modular, layered architecture designed for maintainability and scalability:

### Core Components

- **Server Layer** (`server.js`): Express.js application setup with middleware, routing, and error handling
- **Routes** (`routes/`): API endpoint definitions with validation middleware
- **Controllers** (`controllers/`): Business logic orchestration, delegating to services and handling responses
- **Services** (`services/`): AI integration and external API calls (Google Gemini)
- **Models** (`models/`): MongoDB schemas and data persistence
- **Middleware** (`middleware/`): Request validation, error handling, and 404 responses
- **Validators** (`validators/`): Zod schemas for input validation
- **Utils** (`utils/`): Prompt templates and helper functions
- **Config** (`config/`): Database connection setup

### Data Flow

1. **Request** → Route validation → Controller
2. **Controller** → Service (AI processing) → Model (persistence)
3. **Response** ← Controller ← Service/Model

### Technology Stack

- **Runtime**: Node.js with ES modules
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **AI**: Google Gemini 2.5 Flash API
- **Validation**: Zod schemas
- **Environment**: dotenv for configuration

## How It Works

### Product Categorization

The system analyzes product details using AI to automatically assign:
- **Category**: One of 8 predefined sustainable categories
- **Subcategory**: Specific product type
- **SEO Tags**: 5-10 relevant keywords
- **Sustainability Filters**: Applicable eco-friendly attributes

### B2B Proposal Generation

Generates customized product recommendations for business clients:
- **Product Mix**: Curated selection of eco-friendly items
- **Budget Allocation**: Cost breakdown and optimization
- **Sustainability Impact**: Environmental benefits summary

### AI Integration

- Uses Google Gemini 2.5 Flash for structured JSON responses
- Implements retry logic and error handling
- Logs all AI interactions for monitoring and debugging
- Validates AI responses before processing

## API Endpoints

### Health Check
```
GET /health
```
Returns service status.

### Generate Product Category
```
POST /api/ai/generate-category
Content-Type: application/json

{
  "product_name": "Eco-friendly Water Bottle",
  "description": "Reusable water bottle made from recycled plastic"
}
```

**Response:**
```json
{
  "product": {
    "id": "...",
    "product_name": "...",
    "description": "...",
    "category": "Lifestyle",
    "subcategory": "Water Bottles",
    "seo_tags": ["eco-friendly", "reusable", "water-bottle"],
    "sustainability_filters": ["recyclable", "plastic-free"],
    "createdAt": "..."
  },
  "ai_result": {...}
}
```

### Generate B2B Proposal
```
POST /api/ai/generate-proposal
Content-Type: application/json

{
  "budget": 5000,
  "purpose": "Office supplies for eco-friendly startup",
  "quantity": 100
}
```

**Response:**
```json
{
  "proposal": {
    "id": "...",
    "purpose": "...",
    "budget": 5000,
    "quantity": 100,
    "product_mix": [...],
    "budget_allocation": {...},
    "estimated_cost": 4500,
    "sustainability_impact_summary": "...",
    "createdAt": "..."
  },
  "ai_result": {...}
}
```

## Setup and Installation

1. **Prerequisites**
   - Node.js 18+
   - MongoDB instance
   - Google AI API key

2. **Installation**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create `.env` file:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/ai-commerce
   GOOGLE_AI_API_KEY=your_api_key_here
   NODE_ENV=development
   ```

4. **Start the Server**
   ```bash
   npm run dev  # Development with nodemon
   npm start    # Production
   ```

## Data Models

### Product
- `product_name`: String
- `description`: String
- `category`: String (enum)
- `subcategory`: String
- `seo_tags`: Array<String>
- `sustainability_filters`: Array<String>
- `createdAt`: Date

### Proposal
- `purpose`: String
- `budget`: Number
- `quantity`: Number
- `product_mix`: Array<Object>
- `budget_allocation`: Object
- `estimated_cost`: Number
- `sustainability_impact_summary`: String
- `createdAt`: Date

### AILog
- `module`: String (enum)
- `prompt`: String
- `response`: String
- `metadata`: Map
- `status`: String (enum)
- `errorMessage`: String
- `createdAt`: Date

## Error Handling

- **400**: Validation errors (Zod schema validation)
- **404**: Route not found
- **500**: Internal server errors
- **502**: AI service errors

All errors return consistent JSON format:
```json
{
  "message": "Error description"
}
```

## Development

- **Validation**: Input validation using Zod schemas
- **Logging**: AI interactions logged to MongoDB
- **Testing**: API endpoints tested with sample data
- **Modularity**: Clean separation of concerns across layers

- **Behavior**:
  - Classifies the product into a predefined **category** and **subcategory**.
  - Generates 5–10 **SEO tags**.
  - Suggests **sustainability_filters** such as `plastic-free`, `recyclable`, `reusable`, etc.

### AI B2B Proposal Generator

- **Endpoint**: `POST /api/ai/generate-proposal`
- **Input**:

  ```json
  {
    "budget": 50000,
    "purpose": "Corporate eco-friendly gift kits",
    "quantity": 200
  }
  ```

- **Behavior**:
  - Proposes a **sustainable product mix** that fits within the given budget.
  - Allocates the budget across items.
  - Returns a structured JSON object describing `product_mix`, `budget_allocation`, `estimated_cost`, and a `sustainability_impact_summary`.

---

## Architecture

High-level request flow:

```text
Client
↓
Express API
↓
Controller
↓
AI Service
↓
OpenAI API
↓
MongoDB
```

- **Client**: Any HTTP client (frontend app, Postman, curl).
- **Express API**: Receives HTTP requests and routes them to controllers.
- **Controller**:
  - Validates input payloads.
  - Calls the AI service.
  - Orchestrates persistence to MongoDB.
  - Returns structured JSON responses.
- **AI Service (`aiService.js`)**:
  - Builds prompts using reusable templates from `promptTemplates.js`.
  - Calls the OpenAI Chat Completions API.
  - Parses and normalizes JSON responses.
  - Logs prompts and responses in `AILog`.
- **OpenAI API**: `gpt-4o-mini` model, forced to return JSON via prompt design and `response_format: { type: "json_object" }`.
- **MongoDB**:
  - `Product` collection for category/tag results.
  - `Proposal` collection for B2B proposals.
  - `AILog` collection for AI observability (prompts, responses, errors, metadata).

---

## Prompt Engineering Strategy

- **Reusable templates**:
  - `generateCategoryPrompt(product_name, description)`
  - `generateProposalPrompt(budget, purpose, quantity)`
  - Both live in `utils/promptTemplates.js` and encapsulate all instructions for each module.

- **STRICT JSON enforcement**:
  - Each prompt explicitly:
    - Shows the **exact JSON shape** that the model must output.
    - States:
      - “Do NOT include any additional fields.”
      - “Do NOT include any explanation, comments, or markdown.”
      - “Do NOT include any text before or after the JSON.”
      - “Respond with STRICT JSON only: a single JSON object (no surrounding text).”
  - The OpenAI call also uses `response_format: { type: "json_object" }` to enforce structured output.

- **Post-processing and safety**:
  - The AI service:
    - Parses responses with `JSON.parse` inside `try/catch`.
    - Throws a clear error if the response is not valid JSON.
    - Normalizes and validates key fields (categories, tags, product mix, costs, budget).
    - Applies a final **budget guardrail** to keep the estimated cost within the given budget.

This strategy keeps the AI behavior predictable and makes downstream persistence and API responses reliable.

---

## Setup Instructions

From the project root:

```bash
cd ai-commerce-system
npm install
npm run dev
```

The server will start on `http://localhost:PORT` (default `PORT=5000`).

---

## Environment Variables

Create a `.env` file (you can copy from `.env.example`).

- **`GOOGLE_AI_API_KEY`**
  - Your Google AI API key used by the `@google/generative-ai` SDK.
  - Required for all AI-powered endpoints.
  - Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

- **`MONGODB_URI`** (often shortened as `MONGO_URI`)
  - MongoDB connection string.
  - Example: `mongodb://localhost:27017/ai-commerce-system`

- **`PORT`**
  - HTTP port for the Express server.
  - Default: `5000`

You can also configure `NODE_ENV` and other settings as needed.

---

## API Endpoints

### `POST /api/ai/generate-category`

- **Description**: AI Auto Category Generator.

### `POST /api/ai/generate-proposal`

- **Description**: AI B2B Proposal Generator.

### Health Check

- `GET /health` – returns a simple JSON status object indicating the service is running.

