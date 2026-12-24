# How the whole app works

Pick a scenario and step through it. The orange line is what is happening now.

1. **1. React sends the question** POST /api/agent/query with the conversation id. A new chat creates its conversation first.
2. **2. Gateway checks the JWT**It reads the token from the cookie. Missing, changed or expired means 401.
3. **3. Gateway forwards it to the agent service**The cookie goes with it, so the service can check the JWT itself.
4. **4. Agent loads the conversation**The chat service returns the messages only if the conversation is yours.
5. **5. LangGraph starts**The graph gets the recent messages plus the new question.
6. **6. Router node picks an agent**Gemini chooses chat, coding or search.
7. **7. Search agent looks on the web**Only for search questions. Tavily returns pages, numbered for citations.
8. **8. The agent writes the answer**Gemini answers with that agent's own instructions.
9. **9. Both messages go to the chat service**Your question first, then the answer with its agent and sources.
10. **10. Chat stores them in MongoDB**The first question also becomes the conversation's title.
11. **11. The answer appears**React adds both messages and refreshes the sidebar.

[Whole flow](#whole) [Frontend](#frontend) [Backend](#backend) [LangGraph](#langgraph) [Run it](#run)

## One question, from Enter to answer

Read it from top to bottom. Each column is one part of the app, and each arrow is a message between two parts. Dashed arrows are replies, and orange arrows go to the AI model or the web.

Messages are saved only after the answer is ready, so "Try again" doesn't duplicate your question when an agent fails.

## Frontend: React decides what you see

The login cookie is `httpOnly`, so JavaScript can't read it. React has to ask the backend who is logged in, and everything else follows from that answer. Every click that needs data takes this path:

1. **Page** Chat, login, dashboard
2. **Hook** useAuth, useConversations
3. **Service file** auth, chat and agent
4. **axios** adds /api, sends the cookie
5. **Vite proxy** development only
6. **Gateway** port 8000

### Opening the app

Runs once each time the page loads.

AuthProvider.jsx, ProtectedRoute.jsx, PublicRoute.jsx

**App starts** A full-page spinner is shown.

**Ask who is logged in** GET /api/auth/me, with the cookie

**Did it return a user?**

**No:** Dashboard and chat send you to /login, and remember the page you wanted.

*Yes*

**Save the user in AuthContext** Every page can read it with useAuth().

**Are you on /login or /signup?**

**Yes:** You are sent to the page you wanted, or the dashboard.

*No*

**Show the page**

### Logging in or signing up

The two forms work the same way.

LoginPage.jsx, SignupPage.jsx, AuthProvider.jsx

**You submit the form**

**Are the fields filled in correctly?** Checked in the browser first

**No:** Show the error under the field. Nothing is sent.

*Yes*

**Send it to the backend** The button shows a spinner.

**Did the backend accept it?**

**No:** Show its message, such as "Invalid email or password".

*Yes*

**Save the user in AuthContext** The browser has already stored the cookie.

**PublicRoute redirects you** To the page you wanted, or the dashboard

### Sending a message

The heart of the chat page.

ChatPage.jsx, ChatInput.jsx, agent.service.js

**You press Enter** Your message appears at once, with a "thinking" indicator.

**Is this an existing chat?**

**No:** Create one and move to /chat/\<id>, then carry on.

*Yes*

**Send the question** POST /api/agent/query, waits up to 3 minutes

**Did an answer come back?**

**No:** Show the error with a "Try again" button.

*Yes*

**Add both messages** Only if you are still looking at that chat

**Refresh the sidebar** New title and new order. This also happens after an error.

**Show the answer** Markdown, agent badge and sources

### When a request fails

Every API call goes through one axios client.

utils/axios.js, utils/getErrorMessage.js

**A request fails**

**Is it a 401?** Login, signup and /me are handled separately

**Yes:** The token is missing or expired. Clear the user, which leads to /login.

*No*

**Did the backend send a message?**

**Yes:** Show that message.

*No*

**Did it take too long?** Over 15 seconds, or 3 minutes for agents

**Yes:** "The server took too long to respond."

*No*

**Show a general error** Usually "Cannot reach the server. Is the backend running?"

## Backend: one front door, three services

Only the gateway should be reachable from outside. The auth, chat and agent services also verify the JWT themselves, using the same `JWT_KEY`.

### Gateway

Stops requests without a valid login before they reach a protected service.

gateway/index.js, auth.middleware.js, proxy.js

**Request arrives** Any path under /api

**Is it /api/auth?**

**Yes:** Forward to auth on :8001. No login check here.

*No*

**Is there a token cookie?**

**No:** 401 Token not provided

*Yes*

**Is the JWT valid?** Signature and expiry, checked with JWT_KEY

**No:** 401 Invalid or expired token

*Yes*

**Forward the request** Unchanged, including the cookie with the JWT.

**Is the service running?** Chat on :8002, agent on :8003

**No:** 503 service unavailable

*Yes*

**Send its reply to the browser**

### Auth: signup and login

Both end with the same cookie.

services/auth/controllers/auth.controllers.js

**Request arrives** Email and password, plus a username for signup

**Are all fields there?**

**No:** 400 Please provide …

*Yes*

**Signup: are the name and email unused?** Login skips this step.

**No:** 409 user already exist

*Yes*

**Login: do email and password match?** Compared with the bcrypt hash. Signup skips this step.

**No:** 400 Invalid email or password

*Yes*

**Signup: save the new user** Only a bcrypt hash of the password is stored.

**Sign a JWT** User id and username, valid for 1 day

**Set the cookie and return the user** httpOnly, sameSite=lax, HTTPS-only in production

### Auth: logout and "who am I?"

The two short routes.

auth.route.js, auth.middleware.js

**Is it a logout?** POST /logout

**Yes:** Clear the cookie and reply 200. No token needed.

*No*

**It is GET /me** React asks this when the app opens.

**Is the JWT valid?** Auth checks it itself.

**No:** 401 Invalid or expired token

*Yes*

**Does the user still exist?** Looked up in MongoDB

**No:** 404 User not found

*Yes*

**Return id, username and email** Never the password

### Chat service

The only service that opens the chat database.

services/chat/controllers/chat.controller.js

**Is the JWT valid?** Read from the cookie. It gives the user id.

**No:** 401 Token not provided, or invalid or expired

*Yes*

**Is it about one conversation?**

**No:** List your conversations, or create a new one.

*Yes*

**Saving: is the message valid?** A known role and some text

**No:** 400 with the reason

*Yes*

**Is the conversation yours?** Looked up by its id and your user id together

**No:** 404 Conversation not found

*Yes*

**Saving a message?**

**No:** Return all its messages, oldest first.

*Yes*

**Save it and update the conversation** Title from the first question, moved to the top

**Return the saved message**

### Agent service

Wraps the LangGraph run below.

services/agent/controllers/agent.controller.js

**Is the JWT valid?** Read from the cookie, then passed on to the chat service.

**No:** 401 Token not provided, or invalid or expired

*Yes*

**Is the request valid?** A conversation id and 1 to 20,000 characters

**No:** 400 with the reason

*Yes*

**Can it load the conversation?** From the chat service, as you

**No:** 404 if it isn't yours

*Yes*

**Run the LangGraph workflow** With the last 20 messages and the new question

**Did an agent answer?**

**No:** 503 if the AI is busy, otherwise 500. Nothing is saved.

*Yes*

**Save the question, then the answer** Through the chat service

**Return both messages**

### Where the data lives

Each service owns its own database.

auth.model.js, conversation.model.js, message.model.js

**User, in the auth database** username, email, password hash

**Conversation, in the chat database** title and the user id it belongs to

**Message, in the chat database** conversation id, role, content, and for answers the agent and sources

**Everything links by id** A user has conversations, a conversation has messages

## LangGraph: the router picks one agent

Every question walks this graph once. The router node writes its choice into the shared state, and a conditional edge follows it to that agent.

State passed along: `messages` go in; the router adds `agent` and `reason`; the agent adds `content`, plus `sources` for a search.

### Search agent loop

Gemini decides when it has searched enough.

llm/gemini.js, tools/search.tool.js

**Send the conversation to Gemini** With a web_search tool it may use

**Does Gemini want to search?**

**No:** Its text is the answer. Return it with the sources.

*Yes*

**Search with Tavily** Each page gets a number, so \[1\] matches the sources list.

**Give the results to Gemini** If the search failed, Gemini is told that instead.

**Ask Gemini again** Back to the top, at most 5 rounds

### Every Gemini call

Keeps the app working when a model is busy.

llm/gemini.js

**Take the first model in the list** GEMINI_MODEL, then GEMINI_FALLBACK_MODELS

**Did it fail in the last 5 minutes?**

**Yes:** Skip it and take the next one.

*No*

**Call the model** At most 15 seconds for the router, 60 for an answer

**Is it overloaded, too slow or over its quota?**

**Yes:** Remember that for 5 minutes and try the next model. None left: 503.

*No*

**Return the reply**

## Run it

Use two terminals, then open `http://localhost:5173`. Docker isn't needed.

```
# terminal 1: gateway, auth, chat, agent
cd backend
npm run dev
```

```
# terminal 2: React app
cd frontend
npm run dev
```