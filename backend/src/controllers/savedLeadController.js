import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import * as savedLeadRepo from '../repositories/savedLeadRepository.js';

export const saveLead = asyncHandler(async (req, res) => {
  const { businessId, status } = req.body;
  const lead = await savedLeadRepo.save(req.user.id, businessId, status);
  res.status(201).json({ success: true, data: lead });
});

export const listSavedLeads = asyncHandler(async (req, res) => {
  const leads = await savedLeadRepo.findByUser(req.user.id, req.query.status);
  res.json({ success: true, data: leads });
});

export const updateLeadStatus = asyncHandler(async (req, res) => {
  const lead = await savedLeadRepo.updateStatus(req.user.id, req.params.id, req.body.status);
  if (!lead) throw new ApiError(404, 'Saved lead not found');
  res.json({ success: true, data: lead });
});

export const deleteSavedLead = asyncHandler(async (req, res) => {
  await savedLeadRepo.remove(req.user.id, req.params.id);
  res.json({ success: true, data: null });
});

export const addNote = asyncHandler(async (req, res) => {
  const note = await savedLeadRepo.addNote(req.params.id, req.user.id, req.body.content);
  res.status(201).json({ success: true, data: note });
});

export const listNotes = asyncHandler(async (req, res) => {
  const notes = await savedLeadRepo.findNotes(req.params.id);
  res.json({ success: true, data: notes });
});
