import { Access } from "../steps/access/Access.tsx";
import { Connect } from "../steps/connect/Connect.tsx";
import { Defaults } from "../steps/Defaults.tsx";
import { Done } from "../steps/Done.tsx";
import { Glasses } from "../steps/Glasses.tsx";
import { Project } from "../steps/Project.tsx";
import { Welcome } from "../steps/Welcome.tsx";

// Same order as the labels in steps.ts.
export const screens = [Welcome, Connect, Glasses, Access, Defaults, Project, Done];
