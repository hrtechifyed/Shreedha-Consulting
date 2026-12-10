# Shreedha Consulting — The Open HR Workforce

An independent fictional HR consulting experiment with 50 specialist and five executive playbooks, search, filters, practice cases, a consultation brief builder and experimental browser-local AI conversations.

## Run
Open the GitHub Pages site at https://hrtechifyed.github.io/Shreedha-Consulting/ or serve this folder locally using `python -m http.server 8000` and visit localhost:8000. No build, API key, account, database or paid backend is needed. A file:// URL is not sufficient for the worker.

## Free local chat
Choose a specialist, enable free local AI, and send a question after the model is ready. The pinned Transformers.js 3.8.1 library and quantized HuggingFaceTB/SmolLM2-360M-Instruct (388 MB model weights, Apache-2.0) are downloaded from public CDNs on demand. WebAssembly performs inference on the visitor's device. Browser caching may reduce repeat downloads. Use Wi-Fi and a recent desktop browser; mobile memory and browser restrictions may prevent generation. Stop model terminates the worker, and New conversation clears in-memory history. Copy a playbook if the model is unavailable. No hosted AI inference API, cloud subscription or paid service is provisioned. Visitors bear their own data and device costs. Public hosting and download availability remain subject to providers' free-service terms and limits.

## Limits
This is a small experimental model, not equivalent to premium cloud AI. All roles share one model with different role instructions; no real independent agents or autonomous multi-agent execution. The consultation studio remains a local brief builder. Do not enter personal or confidential employee data; human review is essential. The app does not transmit prompts to a hosted inference endpoint or persist conversations on a server. Third-party code and model files are downloaded from public services, so absolute privacy is not guaranteed. No live research, employment decisions, or legal advice.

Dependencies: https://huggingface.co/docs/transformers.js/v3.8.1/en/installation and https://huggingface.co/HuggingFaceTB/SmolLM2-360M-Instruct.
