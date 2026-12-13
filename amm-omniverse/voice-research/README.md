# Quantum VoiceLab: community-led speech research

Eight research collections, not trained voices or racial classifiers. Each speaker selects their own speech variety, language, pronunciation tradition and permitted uses. Do not infer ethnicity or religion from voice. African American English is a language variety, not a single accent; diaspora languages and Hebrew traditions must be assessed separately. Paleo-Hebrew is a writing system; historical pronunciation requires scholarly review, not a claim of certainty.

## Private corpus workflow
Recruit adult speakers voluntarily, negotiate compensation and separate permissions for training, synthetic output, commercial use and distribution. Retain signed evidence privately; never upload recordings, names, agreements, models or credentials to this public repository or Actions artifacts. The manifest uses pseudonymous IDs, a reviewed agreement reference and expiry. The operator must independently check the agreement and audio provenance; a boolean is not proof. Honor withdrawal, remove source data when appropriate, disable affected voices and assess retraining/deletion obligations before further use.

For each single-speaker experiment, record diverse natural sentences in quiet sessions. Prepare mono 16-bit PCM WAV at 22,050 Hz, with reviewed verbatim transcripts (including Hebrew vowels when appropriate). Use distinct sessions and text for train and held-out evaluation. See manifest.example.json. All sample entries are fictitious and intentionally blocked.

From this directory, on a trusted private machine:
```
python3 prepare_corpus.py --manifest /private/voice/manifest.json --audio /private/voice/audio --out /private/voice/prepared
python3 -m unittest discover -p 'test_*.py'
```
The validator checks consent fields, expiry, speaker identity consistency, file names, SHA-256, WAV format, duration, duplicate content, and session separation. It does not identify speakers, check real consent, measure clipping/noise, or assess pronunciation. A successful preflight is not training readiness certification. Start with separate single-speaker/language experiments; bilingual and liturgical phonemization require additional review.

## Neural training candidate
Piper supports local neural synthesis and training new voices: https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/TRAINING.md . The engine is GPL-3.0-or-later; voice datasets, warm-start checkpoints and weights have separate licenses: https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md . Review exact upstream revision, dataset licenses and distribution obligations before installing or distributing. No upstream packages or models are bundled here.
After private data and phonemizer review, in a pinned Piper training environment, use its train fit entry point with data.csv_path pointing to train.csv (never holdout.csv), data.audio_dir pointing to the private WAV directory, voice name, reviewed espeak/phoneme config, model.sample_rate 22050, private cache and config paths, and explicit GPU/epoch budget. Follow current upstream installation and export instructions. For Biblical Hebrew or community pronunciation, validate phonemes with fluent speakers; do not substitute generic Hebrew. No training or GPU spending is triggered by this repo.
Evaluate independent holdout audio and generated unseen scripts with consenting community reviewers: intelligibility, pronunciation, naturalness, code-switching, cultural fidelity, unwanted stereotype or impersonation, latency, and leakage. Require model card, artifact hashes, consent scope review, qualified signoff, revocation path and deployment rollback. Connect only approved model versions to VoiceLab and HoloLIVE; until then use labeled device voice fallback. Never present browser voices as community-trained models.
