import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import type { ApiRequest, ApiResponse } from './api/_lib/http.ts';
import { parseCookies } from './api/_lib/http.ts';
import portfolioHandler from './api/portfolio.ts';
import contactHandler from './api/contact.ts';
import scoresHandler from './api/scores.ts';
import sessionHandler from './api/auth/session.ts';
import loginHandler from './api/auth/login.ts';
import logoutHandler from './api/auth/logout.ts';
import claimHandler from './api/auth/claim.ts';
import adminContentHandler from './api/admin/content.ts';
import adminPublishHandler from './api/admin/publish.ts';
import adminDiscardHandler from './api/admin/discard.ts';
import adminUploadHandler from './api/admin/upload.ts';
import mediaHandler from './api/media.ts';

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;
  const isProd =
    process.env.NODE_ENV === 'production' || process.argv.includes('--production');
  const disableHmr =
    process.env.DISABLE_HMR === 'true' || Boolean(process.env.CONTROL_PLANE_PORT);

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));
  // Malformed or oversized JSON bodies get a JSON error instead of Express's HTML stack page
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    const status = (err as { status?: number } | null)?.status;
    if (status === 400 || status === 413) {
      res.status(status).json({
        ok: false,
        error: status === 413 ? 'Request body is too large.' : 'Invalid JSON payload.',
      });
      return;
    }
    next(err);
  });
  app.use((req, _res, next) => {
    (req as unknown as ApiRequest).cookies = parseCookies(req.headers.cookie);
    next();
  });

  const wrap =
    (fn: (req: ApiRequest, res: ApiResponse) => Promise<void> | void) =>
    async (req: express.Request, res: express.Response) => {
      await fn(req as unknown as ApiRequest, res as unknown as ApiResponse);
    };

  // Public & Contact APIs
  app.get('/api/portfolio', wrap(portfolioHandler));
  app.post('/api/contact', wrap(contactHandler));
  app.get('/api/scores', wrap(scoresHandler));
  app.post('/api/scores', wrap(scoresHandler));

  // Auth APIs
  app.get('/api/auth/session', wrap(sessionHandler));
  app.post('/api/auth/login', wrap(loginHandler));
  app.post('/api/auth/logout', wrap(logoutHandler));
  app.post('/api/auth/claim', wrap(claimHandler));

  // Protected CMS APIs
  app.get('/api/admin/content', wrap(adminContentHandler));
  app.put('/api/admin/content', wrap(adminContentHandler));
  app.post('/api/admin/publish', wrap(adminPublishHandler));
  app.post('/api/admin/discard', wrap(adminDiscardHandler));
  app.post('/api/admin/upload', wrap(adminUploadHandler));

  // Ensure local uploaded assets are served immediately even in production mode
  const uploadsDir = path.resolve(process.cwd(), 'public/uploads');
  if (fs.existsSync(uploadsDir)) {
    app.use('/uploads', express.static(uploadsDir));
  }
  // Uploads that are not on disk (e.g. committed to GitHub but not deployed yet)
  app.get('/uploads/:folder/:file', (req, res) => {
    const apiReq = req as unknown as ApiRequest;
    apiReq.query = { folder: req.params.folder, file: req.params.file };
    return mediaHandler(apiReq, res as unknown as ApiResponse);
  });

  if (!isProd) {
    if (disableHmr) {
      app.get('/@vite/client', (_req, res) => {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.send(
          [
            'export function createHotContext(){return{accept(){},dispose(){},prune(){},invalidate(){},decline(){},on(){},off(){},send(){},data:{}}}',
            'export function injectQuery(url){return url}',
            'export function updateStyle(id,css){let el=document.querySelector(`style[data-vite-dev-id="${id}"]`);if(!el){el=document.createElement("style");el.setAttribute("data-vite-dev-id",id);document.head.appendChild(el)}el.textContent=css}',
            'export function removeStyle(id){const el=document.querySelector(`style[data-vite-dev-id="${id}"]`);if(el)el.remove()}',
          ].join('\n')
        );
      });
    }

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: disableHmr ? false : undefined,
        hmr: disableHmr ? false : { server: httpServer },
        watch: disableHmr ? null : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
