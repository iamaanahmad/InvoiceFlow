# InvoiceFlow ⚡

**InvoiceFlow** is a sleek, modern, and intelligent application designed to streamline your invoicing process. Built with a powerful tech stack, it offers a seamless user experience for creating, managing, and tracking professional invoices.

![InvoiceFlow Dashboard](https://picsum.photos/seed/invoiceflow-dashboard/1200/800?data-ai-hint=application%20dashboard)
_A preview of the main application dashboard._

---

## ✨ Key Features

- **Effortless Invoice Creation**: A user-friendly form to quickly generate new invoices.
- **AI-Powered Suggestions**: Get smart suggestions for line item descriptions and pricing based on your past invoices, powered by Google's Gemini models.
- **Client Management**: Easily manage your list of clients and bill them for your services.
- **Insightful Dashboard**: Get an at-a-glance overview of your business with key metrics like total revenue, outstanding payments, and overdue invoices.
- **Professional PDF Export**: Generate and print professional, print-ready PDF versions of your invoices.
- **Modern, Responsive UI**: A beautiful and responsive interface built with ShadCN UI and Tailwind CSS that looks great on any device.
- **Dark Mode as Default**: A beautiful, dark-themed UI that's easy on the eyes.

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router & Server Components)
- **AI**: [Genkit](https://firebase.google.com/docs/genkit) with [Google's Gemini models](https://deepmind.google/technologies/gemini/)
- **UI**: [React](https://react.dev/), [ShadCN UI](https://ui.shadcn.com/), [Tailwind CSS](https://tailwindcss.com/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Forms**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)

## 🚀 Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

- Node.js (v20 or later recommended)
- npm or another package manager

### Installation

1.  **Clone the repository** (or set up the project in your environment).

2.  **Install NPM packages**:
    ```sh
    npm install
    ```

3.  **Set up Environment Variables**:
    Create a `.env` file in the root of your project and add your Google AI API key. You can get a key from [Google AI Studio](https://aistudio.google.com/app/apikey).
    ```env
    GEMINI_API_KEY="YOUR_API_KEY"
    ```

4.  **Run the Development Server**:
    ```sh
    npm run dev
    ```

The application should now be running at `http://localhost:9002`.

---

This project was generated and is actively being developed with **Firebase Studio**.
