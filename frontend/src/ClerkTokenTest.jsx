import { useAuth } from "@clerk/clerk-react";

export default function ClerkTokenTest() {
  const { getToken, isSignedIn } = useAuth();

  const testToken = async () => {
    const token = await getToken();

    console.log("Signed in:", isSignedIn);
    console.log("Token available:", Boolean(token));
    console.log("Token length:", token?.length);
  };

  return (
    <button onClick={testToken}>
      Test Clerk Token
    </button>
  );
}