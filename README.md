# SmartFind - Lost and Found Management System



SmartFind is a MERN stack web application that helps people report lost and found items, search community reports, and securely manage item claims.



The platform connects people who have lost belongings with people who have found them through an organized reporting and claim-management workflow.



## Features



### User Authentication

- User registration and login.

- Password hashing using bcrypt.

- JWT-based authentication.

- Protected routes for authenticated users.



### Lost and Found Reports

- Submit lost-item reports.

- Submit found-item reports.

- Browse community reports.

- Search and filter reports.

- View item details and locations.

- Manage personal reports.

- Mark reports as resolved.



### Claim Management

- Submit claims for found items.

- Include a message explaining the claim.

- View submitted claims.

- View claims received for your items.

- Approve or reject pending claims.

- Automatically update item status after approval.

- Prevent duplicate claims for the same item.



## Technology Stack



| Area | Technologies |

|---|---|

| Frontend | React, Vite, CSS |

| Backend | Node.js, Express.js |

| Database | MongoDB Atlas, Mongoose |

| Authentication | JWT, bcryptjs |

| API Requests | Axios |

| Development | VS Code, Code0 |



## Project Structure



```text

SmartFind/

â”œâ”€â”€ backend/

â”‚   â”œâ”€â”€ config/

â”‚   â”‚   â””â”€â”€ db.js

â”‚   â”œâ”€â”€ middleware/

â”‚   â”‚   â””â”€â”€ auth.js

â”‚   â”œâ”€â”€ models/

â”‚   â”‚   â”œâ”€â”€ Claim.js

â”‚   â”‚   â”œâ”€â”€ Item.js

â”‚   â”‚   â””â”€â”€ User.js

â”‚   â”œâ”€â”€ routes/

â”‚   â”‚   â”œâ”€â”€ auth.js

â”‚   â”‚   â”œâ”€â”€ claims.js

â”‚   â”‚   â””â”€â”€ items.js

â”‚   â”œâ”€â”€ app.js

â”‚   â”œâ”€â”€ server.js

â”‚   â””â”€â”€ package.json

â”‚

â”œâ”€â”€ frontend/

â”‚   â”œâ”€â”€ src/

â”‚   â”‚   â”œâ”€â”€ components/

â”‚   â”‚   â”‚   â””â”€â”€ Auth.jsx

â”‚   â”‚   â”œâ”€â”€ services/

â”‚   â”‚   â”‚   â””â”€â”€ api.js

â”‚   â”‚   â”œâ”€â”€ App.jsx

â”‚   â”‚   â”œâ”€â”€ App.css

â”‚   â”‚   â””â”€â”€ ...

â”‚   â””â”€â”€ package.json

â”‚

â”œâ”€â”€ .gitignore

â””â”€â”€ README.md

```



## Installation and Setup



### Prerequisites



- Node.js and npm

- MongoDB Atlas account or MongoDB instance

- Git



### 1. Clone the Repository



```bash

git clone https://github.com/Rushikesh-Pitambare/SmartFind.git

cd SmartFind

```



### 2. Configure the Backend



```bash

cd backend

npm install

```



Create a `.env` file inside the backend directory:



```env

PORT=5000

MONGO\_URI=your\_mongodb\_connection\_string

JWT\_SECRET=your\_secure\_jwt\_secret

```



Replace the example values with your own configuration. Never commit your `.env` file.



### 3. Start the Backend



```bash

npm run dev

```



The backend runs at:



`http://localhost:5000`



Health check:



`http://localhost:5000/api/health`



### 4. Configure the Frontend



Open a second terminal:



```bash

cd frontend

npm install

npm run dev

```



The frontend runs at:



`http://localhost:5173`



## API Endpoints



### Authentication



| Method | Endpoint | Description |

|---|---|---|

| POST | `/api/auth/register` | Register a user |

| POST | `/api/auth/login` | Login a user |



### Items



| Method | Endpoint | Description |

|---|---|---|

| GET | `/api/items` | Get active item reports |

| POST | `/api/items` | Create an item report |

| GET | `/api/items/my` | Get personal reports |

| PATCH | `/api/items/:id/resolve` | Mark an item as resolved |



### Claims



| Method | Endpoint | Description |

|---|---|---|

| POST | `/api/claims` | Submit a claim |

| GET | `/api/claims/my` | View submitted claims |

| GET | `/api/claims/received` | View received claims |

| PATCH | `/api/claims/:id/decision` | Approve or reject a claim |



Protected endpoints require a valid JWT access token in the Authorization header:



`Authorization: Bearer <token>`



## Claim Workflow



1\. A registered user submits a found-item report.

2\. Another registered user submits a claim with a message.

3\. The item owner reviews the received claim.

4\. The owner approves or rejects the claim.

5\. On approval, the item status changes to `claimed`.

6\. Other pending claims for that item are automatically rejected.



## Security and Validation



- Passwords are hashed before storage.

- JWT authentication protects private operations.

- Users can resolve only their own reports.

- Only item owners can approve or reject claims.

- Duplicate claims are prevented.

- Input validation is applied to important operations.

- Environment secrets are excluded from version control.



## AI Development Tool Usage



Code0 (CodeZero) was used as an AI-assisted development tool during the development process.



Development activities included:



- Exploring the existing project structure and backend requirements.

- Using AI assistance while working on Express and MongoDB configuration.

- Reviewing backend model and route implementation.

- Assisting with frontend and authentication development.



All implemented changes were checked in the local development environment. Backend syntax checks, frontend production builds, and application workflows were tested.



## Testing



The following application workflows were manually tested:



- User registration and login.

- Creating lost and found reports.

- Searching and browsing reports.

- Viewing personal reports.

- Resolving reports.

- Submitting item claims.

- Viewing submitted and received claims.

- Approving and rejecting claims.

- Updating item status after approval.



The frontend production build was also verified using:



```bash

npm run build

```



## Future Improvements



- Automated backend and frontend tests.

- Image uploads for item reports.

- Email notifications for claim updates.

- Advanced search and location-based filtering.

- Deployment to a production hosting platform.



## Author



\*\*Rushikesh Pitambare\*\*



GitHub: \[Rushikesh-Pitambare](https://github.com/Rushikesh-Pitambare)



---



SmartFind - Helping people reconnect with their lost belongings.





## Application Screenshots

### Home Page
![SmartFind Home](docs/screenshots/home.png)

### Community Reports
![Lost and Found Reports](docs/screenshots/reports.png)

### User Login
![Login](docs/screenshots/login.png)

### User Registration
![Registration](docs/screenshots/registration.png)

### My Reports
![My Reports](docs/screenshots/my-reports.png)

### My Claims
![My Claims](docs/screenshots/my-claims.png)


## AI Development Tool Usage

Code0 (CodeZero), a VS Code AI development extension, was used during the development of SmartFind.

### Activities Performed

1. **Project Exploration:** Connected the SmartFind GitHub repository to Code0 and indexed the existing project files.

2. **Backend Setup Assistance:** Used Code0 to initiate the backend configuration phase involving Express, MongoDB, and server startup.

3. **Workspace Troubleshooting:** Encountered a repository checkout issue in the Code0 task environment and resolved it by cloning the repository into the local development workspace.

4. **Implementation and Debugging:** Used AI-assisted guidance while developing backend configuration, authentication, database models, API routes, and frontend integration. Some changes were implemented manually because proposed changes were not present in the local working tree.

5. **Independent Verification:** Checked backend JavaScript syntax, frontend production builds, database connectivity, authentication, reporting, and the claim approval workflow.

### Outcome

Code0 was used as a development assistance tool. The final implementation was tested and verified in the local development environment.

