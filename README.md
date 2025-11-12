# Image Generation Server

Backend server for AI image generation, IPFS uploads via Pinata, and NFT metadata management.

## Features

- AI image generation using OpenAI API
- IPFS uploads via Pinata
- NFT metadata generation with professional attributes
- File upload handling with Multer
- Support for sprite and card generation via Python services

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- OpenAI API key
- Pinata API credentials

## Installation

1. Clone the repository:
```bash
git clone https://github.com/SibghatUllah1997/Solana_game.git
cd image-generation-server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Configure your environment variables in `.env`:
```env
PORT=3000
NODE_ENV=production
BACKEND_URL=http://localhost:3000
OPENAI_API_KEY=your_openai_api_key_here
PINATA_API_KEY=your_pinata_api_key_here
PINATA_SECRET_KEY=your_pinata_secret_key_here
PINATA_GATEWAY=your_pinata_gateway_domain_here
DEFAULT_SELLER_FEE_BASIS_POINTS=0
PYTHON_SPRITE_SERVICE=http://localhost:8000  # Optional
PYTHON_CARD_SERVICE=http://localhost:8001    # Optional
```

## Running the Server

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in `.env`).

## API Endpoints

- `GET /` - Health check
- `GET /api/list-images` - List all generated images
- `GET /api/list-metadata` - List all metadata files
- `POST /api/generate-image` - Generate AI image
- `POST /api/generate-image-with-tokenId` - Generate image with token ID
- `POST /api/save-image-from-url` - Save image from URL to IPFS
- `POST /api/generate-character-with-tokenId` - Generate character sprites
- `POST /api/generate-cards` - Generate card images
- `POST /api/pinata/upload-asset` - Upload asset to Pinata IPFS

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | No (default: 3000) |
| `NODE_ENV` | Environment (development/production) | No |
| `BACKEND_URL` | Backend base URL for public assets | Yes |
| `OPENAI_API_KEY` | OpenAI API key | Yes |
| `PINATA_API_KEY` | Pinata API key | Yes |
| `PINATA_SECRET_KEY` | Pinata secret key | Yes |
| `PINATA_GATEWAY` | Pinata gateway domain | Yes |
| `DEFAULT_SELLER_FEE_BASIS_POINTS` | Default NFT seller fee | No (default: 0) |
| `PYTHON_SPRITE_SERVICE` | Python sprite service URL | No |
| `PYTHON_CARD_SERVICE` | Python card service URL | No |

## Deployment

### Vercel

The project includes a `vercel.json` configuration file for easy deployment to Vercel.

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

### Other Platforms

The server can be deployed to any Node.js hosting platform (Heroku, Railway, DigitalOcean, etc.). Make sure to:

1. Set all required environment variables
2. Ensure the `public` directory is writable
3. Configure CORS if needed for your frontend domain

## Project Structure

```
image-generation-server/
├── src/
│   ├── controllers/
│   │   └── index.controller.js    # Route handlers
│   ├── routes/
│   │   └── index.route.js         # API routes
│   └── utils/
│       └── pinata.js              # Pinata IPFS utilities
├── public/                        # Generated files (gitignored)
├── index.js                       # Server entry point
├── package.json
├── vercel.json                    # Vercel deployment config
└── .env.example                   # Environment variables template
```

## License

ISC

