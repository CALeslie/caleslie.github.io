---
title: "To-do Tracker"
date: 2026-11-25T00:00:00+08:00
draft: false
github_link: "https://github.com/CALeslie/todo-webapp"
badges:
  - Python - FastAPI
  - React
  - SQLite / Cloudflare D1
  - REST API Design
imagelink:
  enable: true
  link: /projects/todo-webapp
image: /images/todo-webapp.png
description: ""
summary: "Full-stack to-do app with a FastAPI backend and React frontend, deployed on Cloudflare Workers. Click 'Read more' to learn about how it works!"
toc: 
---

{{<image width=100% maxwidth=100% src="/images/todo-webapp.png">}}

## Overview

I started this project to learn FastAPI and the backend features that come with building a real web service: request validation, proper status codes, a database, authentication and tests. It grew into a full-stack app with a React frontend, user accounts, map pins and admin moderation, deployed on Cloudflare Workers with a D1 database.

{{<image width=100% maxwidth=100% src="/images/todo-list.png">}}

Open to-dos are listed first and can be reordered by dragging. Each one can have a description, a due date shown in your own time zone (past-due items are marked **overdue**), and an optional pin on the map.

## REST API

The backend is a FastAPI app with endpoints for accounts, to-dos, map pins, notices and admin moderation. Every endpoint returns a status code that says what happened:

| Situation | Response |
|---|---|
| Created a to-do or account | **201** |
| Deleted something, or reordered the list | **204** |
| No valid login token | **401** |
| Over a per-user limit (100 to-dos, 20 pins, 10 public pins) | **403** |
| To-do doesn't exist, or belongs to someone else | **404** |
| Username already taken | **409** |
| Invalid input, like an empty title or a pin with only a latitude | **422** |
| Too many login attempts | **429** |

Request bodies are validated with SQLModel (Pydantic) models, so invalid input is turned away with details about what was wrong before it reaches the database.

## Authentication & Security

Every to-do belongs to a user, and each user can only see and change their own. Asking for someone else's to-do returns **404**, the same as one that doesn't exist, so the API never confirms that another user's data is there.

- **Passwords** are stored as PBKDF2-SHA256 hashes, never as plain text.
- **Logging in** returns a signed JWT that expires after a day, which the frontend sends with every request.
- **Rate limiting** guards against password guessing. After 5 failed logins for one username from one address, or 30 from one address across all usernames, within 15 minutes, further attempts get **429 Too Many Requests** with a `Retry-After` header. Registration is limited to 5 attempts per address per hour.
- **Account deletion** asks for the password again, then removes the account and everything it owns.

## Map Pins & Moderation

To-dos can be pinned to a map built with Leaflet and OpenStreetMap. Pins can be dragged to move them, and a pinned to-do can be made **public** so every logged-in user sees it as an orange marker, along with the username of who posted it.

{{<image width=100% maxwidth=100% src="/images/todo-map.png">}}

Since public pins are user-generated content, I added moderation tools. Admins can delete anyone's public pin, giving a reason and optionally a ban from 1 day to 1 year. The pin's owner sees a notice explaining why the next time they open the site, and while banned, their other public pins are made private and they can't publish new ones.

To be a good neighbor to OpenStreetMap's free tile servers, a service worker caches the map tiles you've already viewed for up to 30 days, following their tile usage policy.

## Database & Deployment

The app runs on SQLite in two places: a local file while developing, and Cloudflare's D1 (a hosted SQLite database) in production. A small database layer picks the right one, so the rest of the app doesn't need to know which it's talking to. Tables are defined in versioned SQL migration files, applied in order to both.

Pushing a branch other than production builds a **preview** deployment with its own URL and its own separate database. A test fails the build if a preview is ever pointed at the production database, so experiments can't touch real users' data.

## Testing

The backend has a pytest suite covering the API endpoints, password hashing, rate limiting, the database layer and the Worker entry point. A fake D1 database lets the tests run the production database code path locally without a Cloudflare account.
