/**
 * Banned Dependencies - Banned Name Parts.
 *
 * @since 0.0.0
 */
export type BannedDependencies_BannedNamePart = string;

export type BannedDependencies_BannedNameParts = BannedDependencies_BannedNamePart[];

/**
 * Banned Dependencies - Banned Names.
 *
 * @since 0.0.0
 */
export type BannedDependencies_BannedName = string;

export type BannedDependencies_BannedNames = BannedDependencies_BannedName[];

/**
 * Banned Dependencies - Banned Name Words.
 *
 * @since 0.0.0
 */
export type BannedDependencies_BannedNameWord = string;

export type BannedDependencies_BannedNameWords = BannedDependencies_BannedNameWord[];

/**
 * Banned Dependencies - Banned Scopes.
 *
 * @since 0.0.0
 */
export type BannedDependencies_BannedScope = string;

export type BannedDependencies_BannedScopes = BannedDependencies_BannedScope[];

/**
 * Banned Dependencies - Find Banned Packages.
 *
 * @since 0.0.0
 */
export type BannedDependencies_FindBannedPackages_Lockfile_Package_Name = unknown;

export type BannedDependencies_FindBannedPackages_Lockfile_Package = {
  name?: BannedDependencies_FindBannedPackages_Lockfile_Package_Name;
};

export type BannedDependencies_FindBannedPackages_Lockfile_Packages = Record<string, BannedDependencies_FindBannedPackages_Lockfile_Package>;

export type BannedDependencies_FindBannedPackages_Lockfile = {
  packages?: BannedDependencies_FindBannedPackages_Lockfile_Packages;
};

export type BannedDependencies_FindBannedPackages_Returns = string[];

export type BannedDependencies_FindBannedPackages = (lockfile: BannedDependencies_FindBannedPackages_Lockfile) => BannedDependencies_FindBannedPackages_Returns;

export type BannedDependencies_FindBannedPackages_Packages = Record<string, BannedDependencies_FindBannedPackages_Lockfile_Package>;

export type BannedDependencies_FindBannedPackages_Marker = string;

export type BannedDependencies_FindBannedPackages_FoundName = string;

export type BannedDependencies_FindBannedPackages_Found = Set<BannedDependencies_FindBannedPackages_FoundName>;

export type BannedDependencies_FindBannedPackages_PackagePath = string;

export type BannedDependencies_FindBannedPackages_Entry = BannedDependencies_FindBannedPackages_Lockfile_Package;

export type BannedDependencies_FindBannedPackages_MarkerIndex = number;

export type BannedDependencies_FindBannedPackages_EntryName = unknown;

export type BannedDependencies_FindBannedPackages_Name = string;

export type BannedDependencies_FindBannedPackages_Names = BannedDependencies_FindBannedPackages_Name[];

/**
 * Banned Dependencies - Is Banned.
 *
 * @since 0.0.0
 */
export type BannedDependencies_IsBanned_Name = string;

export type BannedDependencies_IsBanned_Returns = boolean;

export type BannedDependencies_IsBanned = (name: BannedDependencies_IsBanned_Name) => BannedDependencies_IsBanned_Returns;

export type BannedDependencies_IsBanned_LowerName = string;

export type BannedDependencies_IsBanned_BaseName = string;

export type BannedDependencies_IsBanned_Word = string;

export type BannedDependencies_IsBanned_Words = BannedDependencies_IsBanned_Word[];

/**
 * Banned Dependencies - Banned Dependencies - Keeps Every Face Vision And Machine Learning Package Out Of The Installed Tree.
 *
 * @since 0.0.0
 */
export type BannedDependencies_LockfileRaw = string;

export type BannedDependencies_Lockfile = BannedDependencies_FindBannedPackages_Lockfile;
