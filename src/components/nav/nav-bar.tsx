import LangPicker from "../lang-picker";
import SideMenu from "../sidemenu";
import { ModeToggle } from "../themetoggle";
import Logo from "./logo";
import NavSearch from "./nav-search";
import SiteNav from "./site-nav";

const Navbar = () => {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="container-prose flex h-16 items-center gap-4">
        <Logo />
        <SiteNav />
        <div className="ml-auto flex items-center gap-2">
          <NavSearch className="hidden sm:block" />
          <LangPicker />
          <ModeToggle />
          <SideMenu />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
