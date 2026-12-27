# Chit Chat server

Backend of Chit Chat, a real-time one-to-one chat app. The React client is in the [Frontend repo](https://github.com/sydeveloper3/Frontend).

**Stack:** Node.js, Express, MongoDB (Mongoose), Socket.IO, JWT, bcrypt

## Features

- Register and login, with passwords hashed by bcrypt
- JWT auth on every message and user route, and on the socket connection
- Messages saved in MongoDB and delivered live with Socket.IO
- Avatar selection

## Run it locally

You need Node.js 18.11 or newer and a MongoDB database.

```bash
npm install
cp .env.example .env   # then fill in JWT_SECRET
npm run dev
```

Run the tests with `npm test`.

## API

| Method | Route | Auth | Body |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | No | `username`, `email`, `password` |
| POST | `/api/auth/login` | No | `username`, `password` |
| POST | `/api/auth/setAvatar` | Yes | `image` |
| GET | `/api/auth/allUsers` | Yes | |
| POST | `/api/messages/addmsg` | Yes | `to`, `message` |
| POST | `/api/messages/getmsg` | Yes | `to` |

Protected routes need the header `Authorization: Bearer <token>`.

## How auth works

1. Login checks the password with bcrypt and returns a JWT that holds the user's id and expires in 7 days.
2. The client sends that token with every request, and `requireAuth` in `middleware/auth.js` verifies it.
3. The sender of a message is always taken from the token, never from the request body, so one user cannot send or read messages as another.
4. The socket connection sends the same token in its handshake.

## Known limits

- Logging out removes the token from the browser, but the token itself stays valid until it expires. Refresh tokens or a Redis blocklist would fix that.
- `getmsg` returns the full conversation. A long chat would need pagination.
