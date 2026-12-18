import { HttpError, validateApplication, validateFilters, validateId } from '../utils/validation.js';

const notFound = () => new HttpError(404, 'Application not found.');

export function createApplicationController(repository) {
  return {
    list: async (req, res) => {
      res.json({ data: await repository.list(validateFilters(req.query)) });
    },
    get: async (req, res) => {
      const record = await repository.get(validateId(req.params.id));
      if (!record) throw notFound();
      res.json({ data: record });
    },
    create: async (req, res) => {
      const record = await repository.create(validateApplication(req.body));
      res.status(201).json({ data: record });
    },
    update: async (req, res) => {
      const id = validateId(req.params.id);
      const record = await repository.update(id, validateApplication(req.body, { partial: true }));
      if (!record) throw notFound();
      res.json({ data: record });
    },
    remove: async (req, res) => {
      if (!await repository.remove(validateId(req.params.id))) throw notFound();
      res.status(204).end();
    },
  };
}
