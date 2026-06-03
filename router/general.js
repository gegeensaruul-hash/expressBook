const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

// Task 6: Register new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const userExists = users.find(u => u.username === username);
  if (userExists) {
    return res.status(409).json({ message: "User already exists" });
  }

  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Task 1: Get all books
public_users.get('/', function (req, res) {
  return res.status(200).json(books);
});

// Task 2: Get book by ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (book) {
    return res.status(200).json(book);
  }
  return res.status(404).json({ message: "Book not found" });
});

// Task 3: Get books by Author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;
  const result = {};
  for (let key in books) {
    if (books[key].author.toLowerCase() === author.toLowerCase()) {
      result[key] = books[key];
    }
  }
  if (Object.keys(result).length > 0) {
    return res.status(200).json(result);
  }
  return res.status(404).json({ message: "No books found by this author" });
});

// Task 4: Get books by Title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  const result = {};
  for (let key in books) {
    if (books[key].title.toLowerCase().includes(title.toLowerCase())) {
      result[key] = books[key];
    }
  }
  if (Object.keys(result).length > 0) {
    return res.status(200).json(result);
  }
  return res.status(404).json({ message: "No books found with this title" });
});

// Task 5: Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (book) {
    return res.status(200).json(book.reviews);
  }
  return res.status(404).json({ message: "Book not found" });
});

// ============================================================
// Task 10: Get all books using async callback
// ============================================================
public_users.get('/async/allbooks', function (req, res) {
  function getAllBooksAsync(callback) {
    setTimeout(() => {
      callback(null, books);
    }, 0);
  }

  getAllBooksAsync((err, data) => {
    if (err) {
      return res.status(500).json({ message: "Error fetching books" });
    }
    return res.status(200).json(data);
  });
});

// ============================================================
// Task 11: Search by ISBN using Promises
// ============================================================
public_users.get('/promise/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;

  const getBookByISBN = (isbn) => {
    return new Promise((resolve, reject) => {
      const book = books[isbn];
      if (book) {
        resolve(book);
      } else {
        reject("Book not found");
      }
    });
  };

  getBookByISBN(isbn)
    .then(book => res.status(200).json(book))
    .catch(err => res.status(404).json({ message: err }));
});

// ============================================================
// Task 12: Search by Author using async/await
// ============================================================
public_users.get('/async/author/:author', async function (req, res) {
  const author = req.params.author;

  try {
    const getBooksByAuthor = () => {
      return new Promise((resolve, reject) => {
        const result = {};
        for (let key in books) {
          if (books[key].author.toLowerCase() === author.toLowerCase()) {
            result[key] = books[key];
          }
        }
        if (Object.keys(result).length > 0) {
          resolve(result);
        } else {
          reject("No books found by this author");
        }
      });
    };

    const result = await getBooksByAuthor();
    return res.status(200).json(result);
  } catch (err) {
    return res.status(404).json({ message: err });
  }
});

// ============================================================
// Task 13: Search by Title using async/await
// ============================================================
public_users.get('/async/title/:title', async function (req, res) {
  const title = req.params.title;

  try {
    const getBooksByTitle = () => {
      return new Promise((resolve, reject) => {
        const result = {};
        for (let key in books) {
          if (books[key].title.toLowerCase().includes(title.toLowerCase())) {
            result[key] = books[key];
          }
        }
        if (Object.keys(result).length > 0) {
          resolve(result);
        } else {
          reject("No books found with this title");
        }
      });
    };

    const result = await getBooksByTitle();
    return res.status(200).json(result);
  } catch (err) {
    return res.status(404).json({ message: err });
  }
});

module.exports.general = public_users;
