# Information Management System (IMS)

A complete static information management dashboard for suppliers, buyers, products, inventory, reports and settings. The application uses HTML5, CSS3, vanilla JavaScript and browser LocalStorage.

## Features

- Supplier, buyer and product CRUD workflows
- Inventory management with stock-in and stock-out transactions
- Automatic low-stock and out-of-stock status
- Dashboard charts and operational summaries
- Search, filtering, sorting-ready tables and pagination
- Buyer purchase history and supplier product relationships
- Reports, CSV exports and print support
- LocalStorage persistence and demonstration data reset
- Responsive desktop, tablet and mobile interface

## Run locally

Open the project in VS Code and run it with a static server such as Live Server:

```text
http://127.0.0.1:5500/index.html
```

You can also start a simple server from the project directory:

```powershell
python -m http.server 5500
```

Then open `http://localhost:5500`.

## GitHub

```bash
git init
git add .
git commit -m "Build complete IMS application"
git branch -M main
git remote add origin <your-github-repository-url>
git push -u origin main
```

## Vercel

1. Push the project to a GitHub repository.
2. Import the repository in Vercel.
3. Choose the project root.
4. Use the static project settings with no build command.
5. Set the output directory to the project root.
6. Deploy.

No build step or backend configuration is required.
