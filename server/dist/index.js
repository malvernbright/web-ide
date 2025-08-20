"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const body_parser_1 = __importDefault(require("body-parser"));
const morgan_1 = __importDefault(require("morgan"));
const vm2_1 = require("vm2");
const xmldom_1 = require("xmldom");
const python_shell_1 = require("python-shell");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
// Create Express app
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middleware
app.use((0, cors_1.default)({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    methods: ['GET', 'POST'],
    credentials: true
}));
app.use(body_parser_1.default.json());
app.use((0, morgan_1.default)('dev'));
// Create temp directory for file operations if it doesn't exist
const tempDir = path_1.default.join(__dirname, '../temp');
if (!fs_1.default.existsSync(tempDir)) {
    fs_1.default.mkdirSync(tempDir, { recursive: true });
}
// Execute JavaScript code in a sandbox
const executeJavaScript = (code) => {
    return new Promise((resolve) => {
        try {
            // Create a sandbox with VM2
            const vm = new vm2_1.VM({
                timeout: 5000,
                sandbox: {
                    console: {
                        log: (...args) => {
                            console.log(...args);
                            return args.join(' ');
                        }
                    }
                }
            });
            // Capture console.log output
            let output = '';
            const originalLog = console.log;
            console.log = (...args) => {
                output += args.join(' ') + '\n';
                originalLog(...args);
            };
            // Execute the code
            vm.run(code);
            // Restore console.log
            console.log = originalLog;
            resolve({ output });
        }
        catch (error) {
            resolve({
                output: '',
                error: error.message
            });
        }
    });
};
// Validate XML
const validateXML = (xml) => {
    return new Promise((resolve) => {
        try {
            const parser = new xmldom_1.DOMParser({
                errorHandler: {
                    warning: (w) => console.warn(w),
                    error: (e) => {
                        throw new Error(e);
                    },
                    fatalError: (e) => {
                        throw new Error(e);
                    }
                }
            });
            const doc = parser.parseFromString(xml, 'text/xml');
            const xmlString = doc.toString();
            resolve({
                output: `XML is valid. Parsed structure:\n${xmlString}`
            });
        }
        catch (error) {
            resolve({
                output: '',
                error: `XML validation error: ${error.message}`
            });
        }
    });
};
// Execute Python code
const executePython = (code) => {
    return new Promise((resolve) => {
        try {
            // Create a temporary Python file
            const tempFilePath = path_1.default.join(tempDir, `temp_${Date.now()}.py`);
            fs_1.default.writeFileSync(tempFilePath, code);
            // Execute the Python code
            python_shell_1.PythonShell.run(tempFilePath, {})
                .then((results) => {
                const output = results.join('\n');
                // Clean up the temporary file
                fs_1.default.unlinkSync(tempFilePath);
                resolve({ output });
            })
                .catch((err) => {
                // Clean up the temporary file
                fs_1.default.unlinkSync(tempFilePath);
                resolve({ output: '', error: err.message });
            });
        }
        catch (error) {
            resolve({
                output: '',
                error: error.message
            });
        }
    });
};
// Define routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});
app.post('/api/execute', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { code, language } = req.body;
        if (!code || !language) {
            return res.status(400).json({ error: 'Code and language are required' });
        }
        let result;
        switch (language) {
            case 'javascript':
                result = yield executeJavaScript(code);
                break;
            case 'python':
                result = yield executePython(code);
                break;
            case 'xml':
                result = yield validateXML(code);
                break;
            default:
                return res.status(400).json({ error: 'Unsupported language' });
        }
        res.json(result);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
