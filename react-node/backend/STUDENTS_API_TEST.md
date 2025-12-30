# Students API - Test Plan

## Base URL
```
/api/v1/students
```

## Authentication
All endpoints require:
- `Authorization: Bearer <access_token>`
- CSRF token in headers

---

## 1. GET /api/v1/students - List All Students

### Test Cases

#### Get all students (default pagination)
```bash
GET /api/v1/students
```
**Expected Response:**
```json
{
  "students": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

#### Pagination with custom page and limit
```bash
GET /api/v1/students?page=2&limit=20
```
**Expected:** Returns page 2 with 20 items per page

#### Search functionality
```bash
GET /api/v1/students?search=john
```
**Expected:** Returns students where name or email contains "john" (case-insensitive)

#### Filter by class
```bash
GET /api/v1/students?class=Grade 10
```
**Expected:** Returns only students from "Grade 10"

#### Filter by section
```bash
GET /api/v1/students?section=A
```
**Expected:** Returns only students from section "A"

#### Combined filters
```bash
GET /api/v1/students?search=john&class=Grade 10&section=A&page=1&limit=10
```
**Expected:** Returns filtered and paginated results

#### Edge case - Empty results
```bash
GET /api/v1/students?search=nonexistent12345
```
**Expected:** Returns empty students array with pagination metadata

---

## 2. GET /api/v1/students/:id - Get Student Detail

### Test Cases

#### Get valid student
```bash
GET /api/v1/students/1
```
**Expected Response:**
```json
{
    "id": "1",
    "name": "Khushal Bhalsod",
    "email": "khushal@yopmail.com",
    "dob": "1990-05-05T18:30:00.000Z",
    "class": "Grade 10",
    "section": "A",
    "roll": "101",
    "fatherName": "Rikenbhai",
    "fatherPhone": "9923949599",
    "admissionDate": "2010-06-06T18:30:00.000Z"
}
```

#### Invalid student ID (non-numeric)
```bash
GET /api/v1/students/abc
```
**Expected:** `400 Bad Request` - "Invalid student ID"

#### Non-existent student
```bash
GET /api/v1/students/99999
```
**Expected:** `404 Not Found` - "Student not found"

#### Missing ID parameter
```bash
GET /api/v1/students/
```
**Expected:** Route not found (404)

---

## 3. POST /api/v1/students - Create New Student

### Test Cases

#### Create student with valid data (minimal required fields)
```bash
POST /api/v1/students
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com"
}
```
**Expected Response:**
```json
{
  "message": "Student added successfully"
}
```

#### Create student with all fields
```bash
POST /api/v1/students
Content-Type: application/json

{
  "name": "Niyant Shah",
  "email": "niyant@yopmail.com",
  "password": "123456",
  "roll":"110",
  "class_name":"Grade 9",
  "section_name":"B"
}
```
**Expected Response:**
```json
{
  "message": "Student added successfully"
}
```

#### Missing required fields
```bash
POST /api/v1/students
Content-Type: application/json

{
  "name": "Jane Doe"
}
```
**Expected:** `400 Bad Request` - "Email and name are required"

#### Duplicate email (if unique constraint exists)
```bash
POST /api/v1/students
Content-Type: application/json

{
  "name": "Another Student",
  "email": "jane@example.com"
}
```
**Expected:** `500 Internal Server Error` or database constraint error

## 4. PUT /api/v1/students/:id - Update Student

### Test Cases

#### Update student with valid data
```bash
PUT /api/v1/students/1
Content-Type: application/json

{
  "name": "John Updated",
  "email": "john.updated@example.com"
}
```
**Expected Response:**
```json
{
  "message": "Student updated successfully"
}
```


#### Update non-existent student
```bash
PUT /api/v1/students/99999
Content-Type: application/json

{
  "name": "Test",
  "email": "test@example.com"
}
```
**Expected:** `404 Not Found` - "Student not found"

#### Missing student ID
```bash
PUT /api/v1/students/
Content-Type: application/json

{
  "name": "Test",
  "email": "test@example.com"
}
```
**Expected:** Route not found


## 5. DELETE /api/v1/students/:id - Delete Student

### Test Cases

#### Delete existing student
```bash
DELETE /api/v1/students/1
```
**Expected Response:**
```json
{
  "message": "Student deleted successfully"
}
```

#### Delete non-existent student
```bash
DELETE /api/v1/students/99999
```
**Expected:** `404 Not Found` - "Student not found"


#### ✅ Test 5.5: Missing ID parameter
```bash
DELETE /api/v1/students/
```
**Expected:** Route not found

---

## Error Response Format

All errors should follow this format:
```json
{
  "error": "Error message here"
}
```

### Status Codes
- `200 OK` - Successful GET, PUT, DELETE
- `201 Created` - Successful POST (if implemented)
- `400 Bad Request` - Invalid input/validation error
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - CSRF token missing or invalid
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server/database error

---