import Link from "next/link"
export default function Home() {
  return (
    <div >
      <main>
       <h1>hello world</h1>
       <Link href="/about">go to about page</Link>
      </main>
    </div>
  );
}
