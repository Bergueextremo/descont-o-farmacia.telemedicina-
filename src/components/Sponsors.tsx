const Sponsors = () => {
  const sponsors = [
    { name: "Farmácia Descontão", logo: "/uploads/descontao-logo.png" },
    { name: "Farmácia Descontão", logo: "/uploads/descontao-logo.png" },
    { name: "Farmácia Descontão", logo: "/uploads/descontao-logo.png" },
    { name: "Farmácia Descontão", logo: "/uploads/descontao-logo.png" },
  ];

  // Duplicate 4 times so the total array is 16 items.
  const duplicated = [...sponsors, ...sponsors, ...sponsors, ...sponsors];

  return (
    <section className="py-12 md:py-16 px-4 bg-white border-y border-border/50 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="relative flex overflow-hidden">
          <div className="flex animate-infinite-scroll gap-16 pr-16 items-center w-max">
            {duplicated.map((sponsor, index) => (
              <div key={index} className="flex-shrink-0 h-12 md:h-16">
                <img
                  src={sponsor.logo}
                  alt={sponsor.name}
                  className="h-full w-auto object-contain grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Sponsors;
