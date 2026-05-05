const DEFAULT_TASKS = [
  { role: 'pm', time: '09:00', name: 'Persiapan Daily Scrum', desc: 'Review Azure DevOps board, cek status & blocker', isDefault: true },
  { role: 'pm', time: '09:30', name: 'Fasilitasi Daily Scrum', desc: 'Stand-up 15 menit, catat blocker', isDefault: true },
  { role: 'sh', time: '09:45', name: 'Update Azure DevOps post-scrum', desc: 'Status task, estimasi, assign, tutup item selesai', isDefault: true },
  { role: 'pm', time: '10:45', name: 'Sesi User Requirement dengan PO', desc: 'Interview / workshop, gali business need', isDefault: true },
  { role: 'pm', time: '13:00', name: 'Tulis / revisi User Story', desc: 'As a... I want... So that...', isDefault: true },
  { role: 'pm', time: '13:30', name: 'Susun Acceptance Criteria', desc: 'Given-When-Then, terukur & testable', isDefault: true },
  { role: 'pm', time: '14:30', name: 'Backlog Refinement', desc: 'Estimasi, pecah epic, prioritaskan backlog', isDefault: true },
  { role: 'pm', time: '16:00', name: 'Monitor Sprint Progress & Risiko', desc: 'Burndown chart, eskalasi blocker, update stakeholder', isDefault: true },
  { role: 'pm', time: '16:30', name: 'Wrap-up Azure DevOps (EOD)', desc: 'Final update, catat blockers untuk esok', isDefault: true },
  { role: 'ba', time: '10:15', name: 'Review dokumen requirement', desc: 'Cek gap, ambiguitas, kontradiksi', isDefault: true },
  { role: 'ba', time: '11:00', name: 'Dokumentasi hasil requirement (BRD/FRD)', desc: 'Tulis output sesi requirement', isDefault: true },
  { role: 'ba', time: '11:30', name: 'Buat use case / user flow diagram', desc: 'Visualisasikan alur proses bisnis', isDefault: true },
  { role: 'ba', time: '13:45', name: 'Analisis as-is vs to-be process', desc: 'BPMN / flowchart, dokumentasikan business rules', isDefault: true },
  { role: 'ba', time: '15:00', name: 'Update RTM', desc: 'Link requirement → user story → test case', isDefault: true },
  { role: 'ba', time: '15:30', name: 'Koordinasi dengan QA', desc: 'Pastikan test case sesuai Acceptance Criteria', isDefault: true },
  { role: 'ba', time: '16:00', name: 'Validasi requirement dengan PO', desc: 'Konfirmasi pemahaman selaras', isDefault: true },
]

module.exports = { DEFAULT_TASKS }
