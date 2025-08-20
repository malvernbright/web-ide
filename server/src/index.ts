import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import morgan from 'morgan';
import { VM } from 'vm2';
import { DOMParser } from 'xmldom';
import { PythonShell } from 'python-shell';
import fs from 'fs';
import path from 'path';
import { CodeSubmission, ExecutionResult } from './types';

// Create Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://127.0.0.1:3000',
    'http://0.0.0.0:3000',
    'http://client:80',
    'http://client:3000'
  ],
  methods: ['GET', 'POST'],
  credentials: true
}));
app.use(bodyParser.json());
app.use(morgan('dev'));

// Create temp directory for file operations if it doesn't exist
const tempDir = path.join(__dirname, '../temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// Execute JavaScript code in a sandbox
const executeJavaScript = (code: string): Promise<ExecutionResult> => {
  return new Promise((resolve) => {
    try {
      // Create a sandbox with VM2
      const vm = new VM({
        timeout: 5000,
        sandbox: {
          console: {
            log: (...args: any[]) => {
              console.log(...args);
              return args.join(' ');
            }
          }
        }
      });

      // Capture console.log output
      let output = '';
      const originalLog = console.log;
      console.log = (...args: any[]) => {
        output += args.join(' ') + '\n';
        originalLog(...args);
      };

      // Execute the code
      vm.run(code);

      // Restore console.log
      console.log = originalLog;

      resolve({ output });
    } catch (error: any) {
      resolve({
        output: '',
        error: error.message
      });
    }
  });
};

// Validate XML
const validateXML = (xml: string): Promise<ExecutionResult> => {
  return new Promise((resolve) => {
    try {
      const parser = new DOMParser({
        errorHandler: {
          warning: (w: string) => console.warn(w),
          error: (e: string) => {
            throw new Error(e);
          },
          fatalError: (e: string) => {
            throw new Error(e);
          }
        }
      });
      
      const doc = parser.parseFromString(xml, 'text/xml');
      const xmlString = doc.toString();
      
      resolve({ 
        output: `XML is valid. Parsed structure:\n${xmlString}` 
      });
    } catch (error: any) {
      resolve({
        output: '',
        error: `XML validation error: ${error.message}`
      });
    }
  });
};

// Execute Python code
const executePython = (code: string): Promise<ExecutionResult> => {
  return new Promise((resolve) => {
    try {
      // Create a temporary Python file
      const tempFilePath = path.join(tempDir, `temp_${Date.now()}.py`);
      fs.writeFileSync(tempFilePath, code);

      // Execute the Python code
      PythonShell.run(tempFilePath, {})
        .then((results) => {
          const output = results.join('\n');
          // Clean up the temporary file
          fs.unlinkSync(tempFilePath);
          resolve({ output });
        })
        .catch((err) => {
          // Clean up the temporary file
          fs.unlinkSync(tempFilePath);
          resolve({ output: '', error: err.message });
        });
    } catch (error: any) {
      resolve({
        output: '',
        error: error.message
      });
    }
  });
};

// Define routes
app.get('/api/health', (req, res) => {
  console.log('Health check endpoint called');
  res.json({ status: 'ok' });
});

app.post('/api/execute', async (req, res) => {
  console.log('Execute endpoint called with language:', req.body?.language);
  try {
    const { code, language } = req.body as CodeSubmission;
    
    if (!code || !language) {
      console.log('Missing code or language in request');
      return res.status(400).json({ error: 'Code and language are required' });
    }

    let result: ExecutionResult;

    switch (language) {
      case 'javascript':
        result = await executeJavaScript(code);
        break;
      case 'python':
        result = await executePython(code);
        break;
      case 'xml':
        result = await validateXML(code);
        break;
      default:
        return res.status(400).json({ error: 'Unsupported language' });
    }

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
