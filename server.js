// server.js
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const { initDb, addSubmission, getSubmissions } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Parse URL-encoded and JSON bodies
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

async function startServer() {
  await initDb();

  // Form submission
  app.post('/submit', async (req, res) => {
    const { name, email, ssn, phone } = req.body;

    if (!name || !email || !ssn || !phone) {
      return res.status(400).send(`${req.body.name} not complete `);
    }

    await addSubmission({
      name,
      email,
      ssn,
      phone
    });

    res.redirect('/success.html');
  });

  // Admin JSON endpoint
  app.get('/admin', async (req, res) => {
  try {
    const submissions = await getSubmissions(); // Fetch from SQLite

    // Build HTML table rows
    let tableRows = '';
    submissions.forEach(sub => {
      tableRows += `
        <tr>
          <td>${sub.id}</td>
          <td>${sub.name}</td>
          <td>${sub.email}</td>
          <td>${sub.ssn}</td>
          <td>${sub.phone}</td>
          <td>${sub.created_at}</td>
        </tr>
      `;
    });

    // Full HTML page
    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>SBA Submissions Admin</title>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body class="bg-gray-100 p-6">
        <h1 class="text-3xl font-bold mb-6 text-center">SBA Form Submissions</h1>
        <div class="overflow-x-auto">
          <table class="min-w-full bg-white border border-gray-300">
            <thead>
              <tr class="bg-blue-600 text-white">
                <th class="py-2 px-4 border">ID</th>
                <th class="py-2 px-4 border">Name</th>
                <th class="py-2 px-4 border">Email</th>
                <th class="py-2 px-4 border">SSN</th>
                <th class="py-2 px-4 border">Phone</th>
                <th class="py-2 px-4 border">Submitted At</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
        </div>
      </body>
      </html>
    `;

    res.send(html);
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to load submissions.');
  }
});

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();