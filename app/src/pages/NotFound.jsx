import { Button, PageHeader } from "../components/ui";

export default function NotFound() {
  return (
    <>
      <PageHeader eyebrow="404" title="Lost at sea" intro="The page you were looking for has drifted off. Let's get you back to shore." image="./images/hero-lounger.webp" />
      <div className="container-x flex flex-wrap gap-3 py-14">
        <Button to="/">Back home</Button>
        <Button to="/rooms" variant="outline">See our rooms</Button>
      </div>
    </>
  );
}
