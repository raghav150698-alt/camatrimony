import worker from './.open-next/worker.js';
import {maintenanceResponse} from '../../infra/maintenance.mjs';
export * from './.open-next/worker.js';
export default {...worker, fetch(request, env, ctx) {
  return maintenanceResponse(request, env, 'admin') ?? worker.fetch(request, env, ctx);
}};
