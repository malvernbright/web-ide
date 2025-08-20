# Online IDE

A web-based online IDE for running and testing code in JavaScript, Python, and XML.

## Features

- Modern, responsive UI with light and dark themes
- Support for JavaScript, Python, and XML
- Syntax highlighting and code completion
- Real-time code execution
- Error handling and output display

## Project Structure

- `client`: React frontend with Monaco Editor
- `server`: Express backend for code execution

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Python (for Python code execution)

### Installation

1. Clone the repository
2. Install dependencies:

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Running the Application

#### Start the Server

```bash
cd server
npm run dev
```

The server will run on http://localhost:5000

#### Start the Client

```bash
cd client
npm start
```

The client will run on http://localhost:3000

## Usage

1. Select a language (JavaScript, Python, or XML)
2. Write or modify code in the editor
3. Click "Run Code" to execute the code
4. View output or errors in the output panel
5. Toggle between light and dark themes with the theme button

## Technologies Used

- **Frontend**:

  - React with TypeScript
  - Monaco Editor
  - Axios for API requests

- **Backend**:
  - Node.js with Express
  - VM2 for JavaScript sandbox execution
  - Python-shell for Python execution
  - xmldom for XML validation

## License
MIT
