function AboutPage() {
  const pngImages = import.meta.glob<string>("../assets/*.png", {
    eager: true,
    import: "default",
  });
  const profileImageSrc = Object.values(pngImages)[0];

  return (
    <section>
      <h2 className="page-title">About</h2>

      <p className="panel-note">
        CryptoHeight is a single-page crypto dashboard that shows the top 100 coins, live price reports,
        and recommendation insights in one place.
      </p>

      <h3>Technologies</h3>
      <p>
        This website was built with <strong>React</strong> and <strong>TypeScript</strong> as a modern
        single-page application.
      </p>
      <p>
        It uses <strong>Redux Toolkit</strong> for global state management, <strong>React Router</strong> for page
        navigation, and <strong>Vite</strong> for fast development and build performance.
      </p>
      <p>
        Data is fetched from external crypto APIs (CoinGecko and CryptoCompare), and the recommendation flow
        can use OpenAI when configured.
      </p>

      <h3>Creator</h3>
      <p>
        <strong>Name:</strong> Dan Miller
      </p>
      <p>
        <strong>Title:</strong> The epic H9 Progremer
      </p>

      {profileImageSrc ? (
        <img src={profileImageSrc} alt="Dan Miller" width={260} />
      ) : (
        <p className="panel-note">Add your PNG image file to the `src/assets` folder to display it here.</p>
      )}
    </section>
  );
}

export default AboutPage;
