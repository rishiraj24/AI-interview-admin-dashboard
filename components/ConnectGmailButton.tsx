'use client';

export default function ConnectGmailButton() {
  const connectGmail = () => {
    const clientId = process.env.NEXT_PUBLIC_GMAIL_CLIENT_ID!;
    const redirectUri = 'http://localhost:3000/api/auth/callback';
    const scope = 'https://www.googleapis.com/auth/gmail.send';
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;
    window.location.href = authUrl;
  };

  return (
    <button onClick={connectGmail} className="bg-blue-600 text-white px-4 py-2 rounded">
      Connect Gmail
    </button>
  );
}
