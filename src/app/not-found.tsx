import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[720px] flex-col items-start px-4 py-24 sm:px-6">
      <h1 className="display display-hero">404</h1>
      <p className="display display-2 mt-4">This page got detention.</p>
      <p className="meta mt-2 max-w-[30rem]">
        Or it never existed — like the wifi they promised in the brochure.
      </p>
      <Link href="/" className="btn btn-primary mt-8">
        Back to the wall
      </Link>
    </div>
  );
}
