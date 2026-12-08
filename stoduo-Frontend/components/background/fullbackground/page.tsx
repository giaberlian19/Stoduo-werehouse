export default function FullBackground() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 bg-cover bg-center"
      style={{ backgroundImage: 'url("/img/BGForm.jpg")' }}
    />
  );
}
