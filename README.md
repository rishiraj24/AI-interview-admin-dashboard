# AI Alterview Dashboard

A Next.js application for AI-powered hiring and candidate management. This application provides a complete workflow from job creation to candidate evaluation with AI-powered resume analysis.

## Features

- **Authentication**: Login and signup functionality
- **Job Role Management**: Create and manage job roles
- **Resume Upload**: Bulk upload and process candidate resumes
- **AI Processing**: Automated candidate analysis and matching
- **Candidate Results**: Detailed candidate profiles with match scores
- **Interactive Dashboard**: Visual job role cards with progress tracking

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **TypeScript**: Full type safety

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn package manager

### Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd ai-alterview-dashboard
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   # or
   yarn install
   \`\`\`

3. **Run the development server**
   \`\`\`bash
   npm run dev
   # or
   yarn dev
   \`\`\`

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Build for Production

\`\`\`bash
npm run build
npm start
\`\`\`

## Application Flow

1. **Login/Signup** (`/`) - Authentication page
2. **Dashboard** (`/dashboard`) - Overview of job roles
3. **Create Role** (`/create-role`) - Job role creation form
4. **Job Description** (`/create-role/job-description`) - Detailed job description
5. **Upload Resumes** (`/upload-resumes`) - Bulk resume upload
6. **Processing** (`/processing`) - AI analysis progress
7. **Candidate Results** (`/candidate-results`) - Candidate evaluation and matching

## Key Components

- **JobRoleCard**: Interactive dashboard cards with hover effects
- **CandidateResults**: Detailed candidate evaluation interface
- **ProcessingScreen**: Real-time AI analysis progress
- **UploadInterface**: Drag-and-drop file upload

## Styling

The application uses a consistent design system with:
- **Primary Color**: Blue (#3B82F6)
- **Success Color**: Green (#10B981)
- **Warning Color**: Orange (#F59E0B)
- **Rounded Corners**: 20% border radius for cards
- **Animations**: Smooth transitions and hover effects

## Development

### Project Structure
\`\`\`
├── app/                    # Next.js app directory
│   ├── candidate-results/  # Candidate evaluation page
│   ├── create-role/        # Job creation flow
│   ├── dashboard/          # Main dashboard
│   ├── processing/         # AI processing screen
│   └── upload-resumes/     # Resume upload interface
├── components/             # Reusable UI components
│   └── ui/                # shadcn/ui components
└── lib/                   # Utility functions
\`\`\`

### Adding New Features

1. Create new pages in the `app/` directory
2. Add reusable components to `components/`
3. Use TypeScript for type safety
4. Follow the existing design patterns

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
