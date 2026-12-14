\# Shortie — URL Shortener



A full-stack URL shortener application built with \*\*Django REST Framework\*\* and \*\*React\*\*.



Shortie allows users to create, manage, and track shortened URLs through a clean and responsive dashboard.



\## Features



\- User registration and login

\- JWT-based authentication

\- Automatic short URL generation

\- Custom aliases

\- Unique short-code validation

\- URL redirection

\- Click tracking

\- Personal link management

\- Delete shortened links

\- User-specific link ownership

\- Dashboard statistics



\## Tech Stack



\### Backend

\- Python

\- Django 5.2

\- Django REST Framework

\- Simple JWT

\- django-cors-headers

\- SQLite



\### Frontend

\- React

\- Vite

\- JavaScript

\- CSS



\## Project Structure



```text

Shortie/

│

├── Backend/

│   ├── config/

│   ├── links/

│   ├── migrations/

│   ├── manage.py

│   └── requirements.txt

│

├── Frontend/

│   ├── public/

│   ├── src/

│   ├── package.json

│   ├── package-lock.json

│   └── .env.example

│

├── screenshots/

│   ├── dashboard.png

│   ├── my-links.png

│   ├── create-link.png

│   └── profile.png

│

└── README.md

```



\## Getting Started



\### Prerequisites



\- Python 3.11+

\- Node.js

\- npm



\## Backend Setup



\### 1. Navigate to the backend directory



```bash

cd Backend

```



\### 2. Create a virtual environment



```bash

python -m venv venv

```



\### 3. Activate the virtual environment



Windows PowerShell:



```powershell

.\\venv\\Scripts\\Activate.ps1

```



\### 4. Install dependencies



```bash

python -m pip install -r requirements.txt

```



\### 5. Apply database migrations



```bash

python manage.py migrate

```



\### 6. Create an administrator account (optional)



```bash

python manage.py createsuperuser

```



\### 7. Run the development server



```bash

python manage.py runserver

```



Backend address:



```text

http://127.0.0.1:8000/

```



\## Frontend Setup



\### 1. Open another terminal



Navigate to the frontend directory:



```bash

cd Frontend

```



\### 2. Install dependencies



```bash

npm install

```



\### 3. Configure environment variables



Create a copy of `.env.example` and rename it to `.env`.



The `.env.example` file contains:



```env

VITE\_API\_BASE\_URL=http://127.0.0.1:8000

```



Make sure the API URL matches your backend address.



\### 4. Start the development server



```bash

npm run dev

```



Open the address provided by Vite, usually:



```text

http://localhost:5173/

```



\## How It Works



\### Authentication



Shortie uses JSON Web Tokens (JWT) for user authentication.



\- Users can register and log in.

\- Protected API endpoints require authentication.

\- Access tokens are used for authenticated requests.

\- Each user can manage only their own shortened URLs.



\### URL Shortening



Users can submit an original URL and optionally provide a custom alias.



The backend generates or validates a unique short code and stores the relationship between the short code and the original URL.



\### Redirection and Click Tracking



When someone visits a shortened URL:



1\. The backend receives the short code.

2\. The corresponding original URL is retrieved.

3\. The click counter is updated.

4\. The visitor is redirected to the original URL.



\## Screenshots



| Dashboard | My Links |

|:---:|:---:|

| !\[Dashboard](screenshots/dashboard.png) | !\[My Links](screenshots/my-links.png) |



| Create Link | Profile |

|:---:|:---:|

| !\[Create Link](screenshots/create-link.png) | !\[Profile](screenshots/profile.png) |



\## Development Notes



Shortie is a backend-focused portfolio project developed to practice:



\- REST API development

\- Authentication and authorization

\- Database modeling

\- API integration

\- Frontend and backend communication



The backend was implemented using Django REST Framework. The React frontend was generated with the assistance of AI tools, with a focus on integrating the interface with the backend APIs.

