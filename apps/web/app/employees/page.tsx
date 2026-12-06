import { permanentRedirect } from "next/navigation";

/**
 * The Employees page is now /team. next.config.ts redirects this address too;
 * this keeps the move intact if that entry is ever removed, and stops the old
 * page existing as a second copy of the same content.
 */
export default function EmployeesPage(): never {
  permanentRedirect("/team");
}
