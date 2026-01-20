// server.js
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Initialize SQLite Database
const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Create tables
function initializeDatabase() {
  // Documents/Pages table with nested structure
  db.run(
    `
    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      parent_id TEXT,
      type TEXT CHECK(type IN ('section', 'folder', 'page')) NOT NULL,
      title TEXT,
      content TEXT,
      last_saved TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parent_id) REFERENCES documents(id) ON DELETE CASCADE
    )
  `,
    (err) => {
      if (err) console.error('Error creating documents table:', err);
    }
  );

  // Credentials table
  db.run(
    `
    CREATE TABLE IF NOT EXISTS credentials (
      id TEXT PRIMARY KEY,
      app_name TEXT NOT NULL,
      app_link TEXT,
      username TEXT NOT NULL,
      password TEXT NOT NULL,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `,
    (err) => {
      if (err) console.error('Error creating credentials table:', err);
    }
  );

  // User settings table
  db.run(
    `
    CREATE TABLE IF NOT EXISTS user_settings (
      id INTEGER PRIMARY KEY CHECK(id = 1),
      username TEXT,
      theme TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `,
    (err) => {
      if (err) console.error('Error creating user_settings table:', err);
      else {
        // Insert default user settings if not exists
        db.run(
          `
        INSERT OR IGNORE INTO user_settings (id, username, theme)
        VALUES (1, '', '')
      `,
          (insertErr) => {
            if (insertErr)
              console.error('Error inserting default settings:', insertErr);
          }
        );
      }
    }
  );
}

// ==================== DOCUMENTS API ====================

// Get all documents (hierarchical structure)
app.get('/api/documents', (req, res) => {
  db.all('SELECT * FROM documents ORDER BY created_at', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    // Build hierarchical structure
    const buildHierarchy = (parentId = null) => {
      return rows
        .filter((row) => row.parent_id === parentId)
        .map((row) => {
          const item = {
            id: row.id,
            name: row.name,
            type: row.type,
          };

          if (row.type === 'page') {
            item.title = row.title;
            item.content = row.content;
            item.last_saved = row.last_saved;
          } else {
            item.items = buildHierarchy(row.id);
          }

          return item;
        });
    };

    res.json(buildHierarchy());
  });
});

// Create document (section/folder/page)
app.post('/api/documents', (req, res) => {
  const { id, name, parentId, type, title, content, last_saved } = req.body;

  const query = `
    INSERT INTO documents (id, name, parent_id, type, title, content, last_saved)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(
    query,
    [id, name, parentId || null, type, title, content, last_saved],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id, message: 'Document created successfully' });
    }
  );
});

// Update document
app.put('/api/documents/:id', (req, res) => {
  const { name, title, content, last_saved } = req.body;

  const query = `
    UPDATE documents
    SET name = COALESCE(?, name),
        title = COALESCE(?, title),
        content = COALESCE(?, content),
        last_saved = COALESCE(?, last_saved)
    WHERE id = ?
  `;

  db.run(
    query,
    [name, title, content, last_saved, req.params.id],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        message: 'Document updated successfully',
        changes: this.changes,
      });
    }
  );
});

// Delete document
app.delete('/api/documents/:id', (req, res) => {
  db.run('DELETE FROM documents WHERE id = ?', [req.params.id], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({
      message: 'Document deleted successfully',
      changes: this.changes,
    });
  });
});

// ==================== CREDENTIALS API ====================

// Get all credentials
app.get('/api/credentials', (req, res) => {
  db.all(
    'SELECT * FROM credentials ORDER BY created_at DESC',
    [],
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    }
  );
});

// Get single credential
app.get('/api/credentials/:id', (req, res) => {
  db.get(
    'SELECT * FROM credentials WHERE id = ?',
    [req.params.id],
    (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!row) {
        res.status(404).json({ error: 'Credential not found' });
        return;
      }
      res.json(row);
    }
  );
});

// Create credential
app.post('/api/credentials', (req, res) => {
  const {
    id,
    appName,
    appLink,
    username,
    password,
    notes,
    createdAt,
    updatedAt,
  } = req.body;

  const query = `
    INSERT INTO credentials (id, app_name, app_link, username, password, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(
    query,
    [id, appName, appLink, username, password, notes, createdAt, updatedAt],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id, message: 'Credential created successfully' });
    }
  );
});

// Update credential
app.put('/api/credentials/:id', (req, res) => {
  const { appName, appLink, username, password, notes, updatedAt } = req.body;

  const query = `
    UPDATE credentials
    SET app_name = ?, app_link = ?, username = ?, password = ?, notes = ?, updated_at = ?
    WHERE id = ?
  `;

  db.run(
    query,
    [appName, appLink, username, password, notes, updatedAt, req.params.id],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        message: 'Credential updated successfully',
        changes: this.changes,
      });
    }
  );
});

// Delete credential
app.delete('/api/credentials/:id', (req, res) => {
  db.run(
    'DELETE FROM credentials WHERE id = ?',
    [req.params.id],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        message: 'Credential deleted successfully',
        changes: this.changes,
      });
    }
  );
});

// ==================== USER SETTINGS API ====================

// Get user settings
app.get('/api/settings', (req, res) => {
  db.get('SELECT * FROM user_settings WHERE id = 1', [], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(row || { username: '', theme: '' });
  });
});

// Update user settings
app.put('/api/settings', (req, res) => {
  const { username, theme } = req.body;

  const query = `
    UPDATE user_settings
    SET username = ?, theme = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `;

  db.run(query, [username, theme], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Settings updated successfully' });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
});
