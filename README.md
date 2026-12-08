# Chat Backend API

A real-time chat backend built using Node.js, TypeScript, MySQL, and Firebase Firestore. It supports private chats, group chats, messaging, read receipts, last-seen tracking, and message management.

## Technologies Used

- Node.js
- TypeScript
- Express.js
- MySQL
- Firebase Admin SDK
- Firebase Firestore
- REST APIs
- Postman

## Features

- Create or retrieve private chats
- Send and retrieve messages
- Message pagination
- Mark messages as read
- Update last-seen status
- Get user chat lists
- Create group chats
- Add and remove group members
- Get group details
- Edit and delete messages
- Validate chat membership and message ownership

## Project Setup

### 1. Clone the project

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd chat-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=chat_backend

FIREBASE_PROJECT_ID=your-firebase-project-id
GOOGLE_APPLICATION_CREDENTIALS=./credentials/firebase-service-account.json
```

Update the values according to your local configuration.

### 4. Configure MySQL

Create a database named:

```sql
CREATE DATABASE chat_backend;
```

Create the required tables:

- users
- chats
- chat_members

Configure the table columns, primary keys, foreign keys, and unique indexes according to the project schema.

### 5. Configure Firebase

1. Create a Firebase project.
2. Enable Firestore Database.
3. Generate a Firebase Admin SDK service account key.
4. Save the JSON file inside the `credentials` folder.
5. Configure the credentials path in `.env`.

**Important:** Never upload your service account JSON file or `.env` file to GitHub.

### 6. Run the project

```bash
npm run dev
```

Server URL:

```text
http://localhost:5000
```

## API Documentation

Base URL: `http://localhost:5000`

### 1. Create or Get Private Chat

**POST** `/chat/create`

Request:

```json
{
  "userAId": 1,
  "userBId": 2
}
```

Creates a private chat or returns the existing chat.

### 2. Send Message

**POST** `/chat/:chatId/message/send`

Request:

```json
{
  "senderId": 1,
  "text": "Hello, how are you?"
}
```

Stores the message in Firebase Firestore.

### 3. Get Messages

**GET** `/chat/:chatId/messages?userId=1&limit=50`

Retrieves chat messages ordered by timestamp.

### 4. Mark Message as Read

**POST** `/chat/:chatId/message/:messageId/read`

Request:

```json
{
  "userId": 2
}
```

Stores the read receipt in Firestore.

### 5. Update Last Seen

**POST** `/chat/:chatId/lastseen`

Request:

```json
{
  "userId": 2,
  "messageId": "FIRESTORE_MESSAGE_ID"
}
```

Updates the user's last-seen message information.

### 6. Get User Chats

**GET** `/user/:userId/chats`

Retrieves all chats associated with a user.

### 7. Create Group Chat

**POST** `/chat/group/create`

Request:

```json
{
  "groupName": "Development Team",
  "createdBy": 1,
  "memberIds": [2, 3, 4]
}
```

Creates a group and assigns the creator as admin.

### 8. Add Group Members

**POST** `/chat/:chatId/members`

Request:

```json
{
  "adminId": 1,
  "memberIds": [5, 6]
}
```

Allows group admins to add members.

### 9. Remove Group Member

**DELETE** `/chat/:chatId/members/:userId`

Request:

```json
{
  "adminId": 1
}
```

Allows group admins to remove members.

### 10. Get Group Details

**GET** `/chat/:chatId/details`

Retrieves group information and member details.

### 11. Edit Message

**PUT** `/chat/:chatId/message/:messageId/edit`

Request:

```json
{
  "userId": 1,
  "text": "Updated message"
}
```

Allows users to edit their own messages.

### 12. Delete Message

**DELETE** `/chat/:chatId/message/:messageId`

Request:

```json
{
  "userId": 1
}
```

Allows users to delete their own messages.

## Database Structure

### MySQL

**users**
- id
- name
- email
- created_at
- updated_at

**chats**
- id
- chat_type
- group_name
- created_by
- participant_one_id
- participant_two_id
- created_at
- updated_at

**chat_members**
- id
- chat_id
- user_id
- role
- joined_at

### Firebase Firestore

```text
chats/
  {chatId}/
    messages/
      {messageId}/
        senderId
        text
        createdAt
        editedAt

        readReceipts/
          {userId}/
            userId
            readAt

    lastSeen/
      {userId}/
        userId
        lastSeenMessageId
        updatedAt
```

## Testing

All APIs can be tested using Postman.

1. Create users in MySQL.
2. Create private chats.
3. Send and retrieve messages.
4. Test read receipts and last-seen updates.
5. Create groups and manage members.
6. Test message editing and deletion.
7. Verify relational data in MySQL and message data in Firestore.

## Security Notes

- Validate chat membership before accessing messages.
- Only message owners can edit or delete their messages.
- Only group admins can manage group members.
- Keep Firebase credentials and environment variables private.
- For production, use authenticated user identities instead of trusting user IDs supplied in request bodies.

## Author

Developed as a Node.js and TypeScript Chat Backend project.
