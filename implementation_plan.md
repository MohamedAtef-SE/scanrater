# Implementation Plan - ScanRater: Global Full-Stack Barcode Product Review Platform

This plan outlines the architecture for a complete **global full-stack web application**. Every scan, review, and rating is recorded in a **live cloud database** shared by all users worldwide. When any user scans a product's barcode in a supermarket, its details and reviews are instantly stored globally and made visible to all other users immediately.

---

## 🛠️ The Full-Stack Technology Stack

To deliver a high-performance, responsive, and free-to-deploy global system, we will use the following tech stack:

### 1. The Database (Global Storage)
*   **Technology**: **PostgreSQL** (Relational Database)
*   **Cloud Provider**: **Supabase** or **Neon.tech** (Free Tier - Global Serverless Postgres)
*   **Why**: A real, enterprise-grade SQL database hosted in the cloud. It is fully accessible from both your local computer during development and your live production website, ensuring **all users read and write to the exact same database in real-time**.

### 2. The Backend (API Server)
*   **Language**: **TypeScript** (compiled to Node.js)
*   **Framework**: **Express.js** (Node.js web framework)
*   **ORM**: **Prisma ORM** (A modern, type-safe database client. It acts like C#'s Entity Framework Core, managing migrations, relationships, and queries to our global cloud PostgreSQL database).
*   **Hosting**: **Render.com** or **Railway.app** (Free Tier - Cloud Web Services). Your API server is always live, listening for requests from phone cameras anywhere in the world.

### 3. The Frontend (Client App)
*   **Language**: **TypeScript + React** (using Vite for ultra-fast performance)
*   **Camera Scanner**: `html5-qrcode` library (a high-performance, client-side camera barcode reader that is fully mobile-responsive and handles low-light supermarkets).
*   **Styling**: Premium Glassmorphism Vanilla CSS (curated HSL palettes, glowing dark-mode UI, smooth animations).
*   **Hosting**: **Vercel** or **Netlify** (Free Tier - Global CDN static hosting with automatic SSL/HTTPS, which is *required* for camera scanner access).

---

## 🔄 Global Scanning & Review Flow

Here is exactly how it works when a user is in a supermarket:

```mermaid
sequenceDiagram
    autonumber
    actor User as User with Mobile Camera
    participant UI as React Frontend (Vercel)
    participant API as Express API Server (Render)
    participant DB as Cloud PostgreSQL (Supabase)
    participant OFF as Open Food Facts API (Global Directory)

    User->>UI: Scans Barcode in Supermarket
    UI->>API: GET /api/products/:barcode (Query global database)
    API->>DB: Query Product by Barcode
    
    alt Product exists in Global Database
        DB-->>API: Return Product + All User Reviews
        API-->>UI: Return Product details & existing reviews
        UI->>User: Displays high-fidelity page, average rating, reviews, & "Add Rating" form
    else Product is NEW (does not exist in Global Database)
        API-->>UI: Product Not Found
        UI->>OFF: GET /api/v2/product/:barcode.json (Fetch global directory)
        
        alt Found in Open Food Facts
            OFF-->>UI: Returns Product Name, Brand, Image, Category
            UI->>API: POST /api/products (Save imported details)
            API->>DB: Insert new Product
            DB-->>API: Product Saved
            API-->>UI: Product Created Successfully
            UI->>User: Displays auto-filled Product Page & "Be the first to rate!"
        else Not Found in Open Food Facts (e.g. niche item)
            UI->>User: Shows beautiful manual entry registration form
            User->>UI: Enters Name, Brand, Category, submits
            UI->>API: POST /api/products (Submit manual details)
            API->>DB: Insert new Product
            DB-->>API: Product Saved
            API-->>UI: Product Created Successfully
            UI->>User: Displays Product Page & lets user rate it
        end
    end
    
    User->>UI: Submits Rating (1-5 Stars) & Review Comment
    UI->>API: POST /api/products/:barcode/reviews (Submit review)
    API->>DB: Create Review linked to Product
    DB-->>API: Review Saved & Linked
    API-->>UI: Review Created
    UI->>User: Displays newly updated global average rating!
```

---

## 🗄️ Database Tables (Schema)

Prisma will create and maintain these tables in the cloud PostgreSQL database:

```prisma
// This is the database schema definition that Prisma deploys to PostgreSQL
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL") // Connection URL to live Supabase database
}

generator client {
  provider = "prisma-client-js"
}

// Product Table
model Product {
  id          String   @id @default(uuid())
  barcode     String   @unique                  // Scanned barcode (index for fast queries)
  name        String
  brand       String
  category    String
  imageUrl    String?                           // Product photo URL
  description String?
  nutriScore  String?                           // Imported health indicators (if food item)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  reviews     Review[]                          // One-to-Many relation with reviews
}

// Review Table
model Review {
  id        String   @id @default(uuid())
  rating    Int      // 1 to 5 stars
  comment   String   @db.Text
  userName  String   // Name/Nickname of reviewer
  tags      String   // Comma-separated tags (e.g. "Great Value, Healthy")
  createdAt DateTime @default(now())
  productId String
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
}
```

---

## 🚀 Free Deployment Guide

1.  **Database**: Create a free project on **Supabase.com** or **Neon.tech**. Copy your PostgreSQL connection string (`DATABASE_URL`).
2.  **Backend (Express Server)**: Create a free Web Service on **Render.com**. Set the environment variable `DATABASE_URL` to your cloud connection string. Render will compile your TypeScript and keep the server running.
3.  **Frontend (React App)**: Create a free site on **Vercel**. Connect your GitHub repository. Vercel automatically deploys it with SSL (HTTPS) so the camera works. Set `VITE_API_URL` pointing to your Render backend API.

---

## 🧪 Verification Plan

1.  **Global Connectivity**: Run the Express server locally while pointing to the cloud PostgreSQL database. Verify you can write a review on one device and read it on another.
2.  **API Routing**: Ensure `/api/products` correctly calculates global average ratings using PostgreSQL aggregates (`_avg`, `_count`).
3.  **Barcode Live Lookup**: Verify that scanning a real supermarket item (e.g., `3017620422003` for Nutella) fetches the name and image automatically from Open Food Facts API and registers it on the global database.
4.  **Simultaneous Access**: Verify that two separate browser tabs running on different devices (e.g. your computer and your phone) synchronize ratings in real-time.
