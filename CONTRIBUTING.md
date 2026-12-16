# Contributing to AftercareOS

Author and maintainer: [Gaurav Bachhav](https://github.com/gauravbachhav3486-web).

This project is an early-stage MVP.

## Getting started
1. Fork the repo and create a branch: `git checkout -b feature/your-feature`
2. Follow the setup steps in `README.md`.
3. Run backend tests: `cd backend && python manage.py test`
4. Run frontend build: `cd frontend && npm run build`

## Guidelines
- Keep changes focused; one feature or fix per pull request.
- Never commit secrets, `.env` files, or real customer data. Use synthetic data only.
- Add or update tests for backend behaviour you change.
- Follow the existing code style (Django + DRF, React + TypeScript + Tailwind).
- Describe what you changed and how you tested it in the PR.

## Reporting issues
Open an issue with steps to reproduce, expected vs actual behaviour, and your environment.
