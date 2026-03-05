const dynamic = async () => {
  const name = process.argv[2];

  try {
    const module = await import(`./plugins/${name}.js`);
    const result = module.run();
    console.log(result);
  } catch {
    console.log("Plugin not found");
    process.exit(1);
  }
};

await dynamic();
