# Conversation query CLI R001
Internal reusable research utility; not a new Host, browser, sync engine or provider API. Node 22+; dependency-free stored ZIP32 writer with CRC32 and SHA-256 readback. PowerShell is used only for the example shell commands. Source is public-safe; real conversation data, indexes, manifests and proof ZIPs must remain outside Git. Existing Host conversation sync is the upstream authority.

## Agent recipe
Use the existing authorized local corpus. For full history use a user-authorized ChatGPT account export: extract its conversations.json or numbered conversations-*.json files to a private folder. No browser/session credential extraction. If export is absent, use the partial journal adapter only and disclose coverage. Never infer absence of conversations from an incomplete source.

```powershell
node query.mjs --input C:/private/export --out C:/private/result.zip --date 2025-02-14 --date 2026-10-28
node query.mjs --input C:/private/export --out C:/private/range.zip --from 2025-01-01 --to 2026-12-01 --basis message --mode messages --role user
node query.mjs --input C:/private/export --out C:/private/topic.zip --contains "design" --exclude "draft" --title "project"
node query.mjs --source journal --input C:/VIVIM/conversations --out C:/VIVIM/private-proofs/journal.zip --date 2026-11-26
node test.mjs C:/VIVIM/private-proofs/fixture
```

Repeated dates and IDs are OR; other constraints are AND. Dates inclusive in Europe/Madrid by default; change --zone. --basis created (default), updated, or message. --mode threads returns entire matching thread including branches, --mode messages returns only matching messages. --role user selects prompts. --contains terms are AND within one message; --exclude excludes matching messages. --query accepts JSON filters, not arbitrary executable code. Every ZIP contains normalized JSON, transcript.txt and manifest with source hashes, date inventory and coverage, plus immediate ZIP readback verification. No matching dates produce an explicit zero-result ZIP, not a claim that the account had no chats.

Journal timestamps represent operational records, not necessarily actual chat dates; journal IDs are not necessarily unique provider conversations. The journal adapter deliberately excludes raw credentials and does not invent user prompts. ChatGPT export preserves message content and branch linkage, not binary attachment contents; project metadata, regex and compound Boolean grouping are not yet implemented. Do not equate fixture tests or partial operational data with complete live history acceptance. Use fresh output filenames; never commit private proof ZIPs.
