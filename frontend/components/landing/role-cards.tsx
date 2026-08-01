const roles = [
  {
    name: "Institution Admin",
    dotClass: "bg-marker-blue",
    description:
      "Registers the school, reserves its subdomain, and invites lecturers.",
  },
  {
    name: "Lecturer",
    dotClass: "bg-marker-green",
    description:
      "Creates courses, posts materials, and grades student submissions.",
  },
  {
    name: "Student",
    dotClass: "bg-marker-amber",
    description:
      "Joins courses at the school's subdomain and submits coursework.",
  },
];

export function RoleCards() {
  return (
    <section id="roles" className="border-b border-rule-line px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Three roles, one campus
        </h2>
        <p className="mt-2 max-w-lg text-ink-soft">
          Only the institution admin signs up here. Everyone else joins through
          an invite sent to their school&apos;s own address.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {roles.map((role) => (
            <div
              key={role.name}
              className="rounded-xl border border-rule-line bg-white p-6"
            >
              <span
                className={`mb-4 inline-block h-3 w-8 rounded-full ${role.dotClass}`}
              />
              <h3 className="font-display text-lg font-semibold text-ink">
                {role.name}
              </h3>
              <p className="mt-2 text-sm text-ink-soft">{role.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
