export default function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <a className="logo" href="#home">
      <img src={dark ? "/vellmont-alien.svg" : "/mark-gold.svg"} alt="" />
      Vellmont Music
    </a>
  );
}
