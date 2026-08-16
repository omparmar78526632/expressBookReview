const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios');

// Register a new user
public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (username && password) {
    if (isValid(username)) {
      users.push({ "username": username, "password": password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    } else {
      return res.status(404).json({ message: "User already exists!" });
    }
  }
  return res.status(404).json({ message: "Unable to register user. Username and password required." });
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).json(books[isbn]);
  } else {
    return res.status(404).json({ message: "Book not found" });
  }
});

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author.toLowerCase();
  const keys = Object.keys(books);
  let matchedBooks = [];

  keys.forEach((key) => {
    if (books[key].author.toLowerCase() === author) {
      matchedBooks.push({ isbn: key, ...books[key] });
    }
  });

  if (matchedBooks.length > 0) {
    return res.status(200).json(matchedBooks);
  } else {
    return res.status(404).json({ message: "No books found by this author" });
  }
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title.toLowerCase();
  const keys = Object.keys(books);
  let matchedBooks = [];

  keys.forEach((key) => {
    if (books[key].title.toLowerCase() === title) {
      matchedBooks.push({ isbn: key, ...books[key] });
    }
  });

  if (matchedBooks.length > 0) {
    return res.status(200).json(matchedBooks);
  } else {
    return res.status(404).json({ message: "No books found with this title" });
  }
});

// Get book review based on ISBN
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  } else {
    return res.status(404).json({ message: "Book not found" });
  }
});

/* ==========================================================
   Async/Await & Promises Implementation (Axios compliant)
   ========================================================== */

// Get all books using Async/Await
public_users.get('/async/books', async (req, res) => {
  try {
    const getBooks = () => Promise.resolve(books);
    const result = await getBooks();
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching books" });
  }
});

// Get book by ISBN using Promises
public_users.get('/async/isbn/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  const getBookByISBN = new Promise((resolve, reject) => {
    if (books[isbn]) {
      resolve(books[isbn]);
    } else {
      reject({ status: 404, message: "Book not found" });
    }
  });

  getBookByISBN
    .then((book) => res.status(200).json(book))
    .catch((err) => res.status(err.status || 500).json({ message: err.message }));
});

// Get book by Author using Async/Await
public_users.get('/async/author/:author', async (req, res) => {
  const author = req.params.author.toLowerCase();
  const getByAuthor = () => {
    return new Promise((resolve) => {
      let filtered = [];
      Object.keys(books).forEach((key) => {
        if (books[key].author.toLowerCase() === author) {
          filtered.push({ isbn: key, ...books[key] });
        }
      });
      resolve(filtered);
    });
  };

  try {
    const results = await getByAuthor();
    if (results.length > 0) {
      return res.status(200).json(results);
    }
    return res.status(404).json({ message: "No books found by this author" });
  } catch (err) {
    return res.status(500).json({ message: "Error fetching books" });
  }
});

// Get book by Title using Async/Await
public_users.get('/async/title/:title', async (req, res) => {
  const title = req.params.title.toLowerCase();
  const getByTitle = () => {
    return new Promise((resolve) => {
      let filtered = [];
      Object.keys(books).forEach((key) => {
        if (books[key].title.toLowerCase() === title) {
          filtered.push({ isbn: key, ...books[key] });
        }
      });
      resolve(filtered);
    });
  };

  try {
    const results = await getByTitle();
    if (results.length > 0) {
      return res.status(200).json(results);
    }
    return res.status(404).json({ message: "No books found with this title" });
  } catch (err) {
    return res.status(500).json({ message: "Error fetching books" });
  }
});

module.exports.general = public_users;