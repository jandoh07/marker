const roles = [
  {
    name: "Institution Admin",
    dotClass: "bg-primary",
    badge: "Admin",
    description:
      "Registers the institution and owns the subdomain. Creates courses, assigns lecturers, and onboards students by issuing temporary credentials they reset on first login.",
    capabilities: [
      "Create & manage courses",
      "Add lecturers and students",
      "Issue temporary credentials",
      "Full institution oversight",
    ],
  },
  {
    name: "Lecturer",
    dotClass: "bg-emerald-500",
    badge: "Lecturer",
    description:
      "Focuses entirely on their assigned courses. Uploads lecture notes and resources, sets quizzes, publishes assignments, and reviews student submissions.",
    capabilities: [
      "Upload course resources & notes",
      "Create quizzes",
      "Publish assignments",
      "Review student submissions",
    ],
  },
  {
    name: "Student",
    dotClass: "bg-amber-500",
    badge: "Student",
    description:
      "Enrolled by the admin into specific courses. Accesses materials, takes quizzes, and submits assignments — all within their school's dedicated portal.",
    capabilities: [
      "Access course materials",
      "Take quizzes",
      "Submit assignments",
      "Track enrolled courses",
    ],
  },
];

export function RoleCards() {
  return (
    <section id="roles" className="border-b border-border bg-white px-6 py-20">
      <div className="mx-auto max-w-5xl">
        <h2 className="font-display text-2xl font-semibold sm:text-3xl">
          Three roles, one campus
        </h2>
        <p className="mt-2 max-w-lg text-muted-foreground">
          Only the institution admin registers here. Lecturers and students join
          through credentials issued by the admin at your school&apos;s private
          portal.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {roles.map((role) => (
            <div
              key={role.name}
              className="group rounded-2xl border border-border bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <span
                className={`mb-5 inline-block h-1 w-10 rounded-full ${role.dotClass}`}
              />
              <h3 className="font-display text-lg font-semibold">
                {role.name}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {role.description}
              </p>
              <ul className="mt-5 space-y-1.5">
                {role.capabilities.map((cap) => (
                  <li
                    key={cap}
                    className="flex items-center gap-2 text-xs text-muted-foreground"
                  >
                    <svg
                      className="h-3.5 w-3.5 shrink-0 text-primary"
                      fill="none"
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 8l3.5 3.5L13 4.5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {cap}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
