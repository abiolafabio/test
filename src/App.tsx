import { useState } from "react";
//bazzz

const positions = ["GK", "DEF", "MID", "FWD"];

const criteria: Record<string, string[]> = {
	GK: [
		"Shot Stopping",
		"Handling",
		"1v1 Situations",
		"Positioning",
		"Footwork",
		"Distribution",
		"Communication",
		"Decision",
		"Aerial",
		"Composure",
	],
	DEF: [
		"Tackling",
		"1v1 Defending",
		"Positioning",
		"Marking",
		"Interceptions",
		"Heading",
		"Passing",
		"Ball Control",
		"Decision",
		"Communication",
		"First Touch",
		"Vision",
		"Dribbling",
		"Shooting",
	],
	MID: [
		"First Touch",
		"Passing",
		"Vision",
		"Ball Control",
		"Dribbling",
		"Possession",
		"Positioning",
		"Tackling",
		"Work Rate",
		"Communication",
	],
	FWD: [
		"Finishing",
		"First Touch",
		"Dribbling",
		"Pace",
		"Decision",
		"Positioning",
		"Ball Control",
		"Heading",
		"Work Rate",
		"Communication",
	],
};

const ratingColors: Record<number, string> = {
	1: "#e74c3c",
	2: "#e67e22",
	3: "#f1c40f",
	4: "#2ecc71",
	5: "#27ae60",
};

function RatingButton({
	value,
	selected,
	onChange,
}: { value: number; selected: boolean; onChange: (v: number) => void }) {
	return (
		<button
			onClick={() => onChange(value)}
			style={{
				width: 36,
				height: 36,
				borderRadius: "50%",
				border: "2px solid",
				borderColor: selected ? ratingColors[value] : "#334",
				background: selected ? ratingColors[value] : "transparent",
				color: selected ? "#fff" : "#8899aa",
				fontWeight: 700,
				fontSize: 14,
				cursor: "pointer",
				transition: "all 0.15s",
				transform: selected ? "scale(1.18)" : "scale(1)",
				fontFamily: "inherit",
			}}
		>
			{value}
		</button>
	);
}

function ScoreRow({
	label,
	value,
	onChange,
}: { label: string; value: number; onChange: (v: number) => void }) {
	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				padding: "8px 0",
				borderBottom: "1px solid #1e2a38",
			}}
		>
			<span
				style={{
					color: "#cdd9e5",
					fontSize: 14,
					fontFamily: "'Barlow', sans-serif",
					letterSpacing: 0.3,
				}}
			>
				{label}
			</span>
			<div style={{ display: "flex", gap: 6 }}>
				{[1, 2, 3, 4, 5].map((v) => (
					<RatingButton
						key={v}
						value={v}
						selected={value === v}
						onChange={onChange}
					/>
				))}
			</div>
		</div>
	);
}

function avg(vals: number[]): string {
	const filled = vals.filter((v) => v > 0);
	if (!filled.length) return "0.00";
	return (filled.reduce((a, b) => a + b, 0) / filled.length).toFixed(2);
}

function RadarChart({
	scores,
	labels,
}: { scores: Record<string, number>; labels: string[] }) {
	const n = labels.length;
	if (n < 3) return null;
	const cx = 120,
		cy = 120,
		r = 90;
	const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
	const pts = (scale: number) =>
		labels.map((_, i) => {
			const a = angle(i);
			return [cx + Math.cos(a) * r * scale, cy + Math.sin(a) * r * scale];
		});
	const toPath = (points: number[][]) =>
		points
			.map(
				(p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`,
			)
			.join(" ") + " Z";
	const dataPoints = labels.map((l, i) => {
		const a = angle(i);
		const v = (scores[l] || 0) / 5;
		return [cx + Math.cos(a) * r * v, cy + Math.sin(a) * r * v];
	});
	return (
		<svg width={240} height={240} style={{ overflow: "visible" }}>
			{[0.2, 0.4, 0.6, 0.8, 1].map((s) => (
				<path
					key={s}
					d={toPath(pts(s))}
					fill="none"
					stroke="#243040"
					strokeWidth={1}
				/>
			))}
			{labels.map((_, i) => {
				const a = angle(i);
				return (
					<line
						key={i}
						x1={cx}
						y1={cy}
						x2={cx + Math.cos(a) * r}
						y2={cy + Math.sin(a) * r}
						stroke="#243040"
						strokeWidth={1}
					/>
				);
			})}
			<path
				d={toPath(dataPoints)}
				fill="rgba(52,211,153,0.25)"
				stroke="#34d399"
				strokeWidth={2}
			/>
			{dataPoints.map(([x, y], i) => (
				<circle key={i} cx={x} cy={y} r={4} fill="#34d399" />
			))}
			{labels.map((l, i) => {
				const a = angle(i);
				const lx = cx + Math.cos(a) * (r + 18);
				const ly = cy + Math.sin(a) * (r + 18);
				return (
					<text
						key={i}
						x={lx}
						y={ly}
						textAnchor="middle"
						dominantBaseline="middle"
						fontSize={9}
						fill="#8899aa"
						fontFamily="'Barlow', sans-serif"
					>
						{l.length > 8 ? l.slice(0, 7) + "…" : l}
					</text>
				);
			})}
		</svg>
	);
}

interface ReportData {
	name: string;
	position: string;
	scores: Record<string, number>;
	comments: string;
	date: string;
	onBack: () => void;
}

function Report({
	name,
	position,
	scores,
	comments,
	date,
	onBack,
}: ReportData) {
	const cats = criteria[position] || [];
	const overall = avg(cats.map((c) => scores[c] || 0));
	const overallNum = Number.parseFloat(overall);
	const strengths = cats
		.filter((c) => (scores[c] || 0) >= 4)
		.sort((a, b) => (scores[b] || 0) - (scores[a] || 0));
	const improvements = cats
		.filter((c) => (scores[c] || 0) > 0 && (scores[c] || 0) <= 2)
		.sort((a, b) => (scores[a] || 0) - (scores[b] || 0));
	const overallColor =
		overallNum >= 4
			? "#34d399"
			: overallNum >= 3
				? "#fbbf24"
				: overallNum >= 2
					? "#f97316"
					: "#f87171";

	return (
		<div style={{ fontFamily: "'Barlow', sans-serif", color: "#cdd9e5" }}>
			<button
				onClick={onBack}
				style={{
					background: "transparent",
					border: "1px solid #334",
					color: "#8899aa",
					borderRadius: 6,
					padding: "6px 14px",
					cursor: "pointer",
					marginBottom: 20,
					fontFamily: "inherit",
					fontSize: 13,
					display: "flex",
					alignItems: "center",
					gap: 6,
				}}
			>
				← Back to Form
			</button>

			{/* Header */}
			<div
				style={{
					background: "linear-gradient(135deg, #0d4f3c 0%, #0a3528 100%)",
					borderRadius: 12,
					padding: "24px 28px",
					marginBottom: 16,
				}}
			>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "flex-start",
						flexWrap: "wrap",
						gap: 12,
					}}
				>
					<div>
						<div
							style={{
								fontSize: 11,
								letterSpacing: 3,
								color: "#34d399",
								fontWeight: 700,
								textTransform: "uppercase",
								marginBottom: 4,
							}}
						>
							Player Evaluation Report
						</div>
						<div
							style={{
								fontSize: 28,
								fontFamily: "'Barlow Condensed', sans-serif",
								fontWeight: 800,
								color: "#fff",
								letterSpacing: 1,
							}}
						>
							{name}
						</div>
						<div style={{ fontSize: 14, color: "#6ee7b7", marginTop: 2 }}>
							{position} · {date}
						</div>
					</div>
					<div style={{ textAlign: "center" }}>
						<div
							style={{
								fontSize: 48,
								fontFamily: "'Barlow Condensed', sans-serif",
								fontWeight: 800,
								color: overallColor,
								lineHeight: 1,
							}}
						>
							{overall}
						</div>
						<div
							style={{
								fontSize: 11,
								color: "#6ee7b7",
								letterSpacing: 2,
								textTransform: "uppercase",
							}}
						>
							Overall / 5
						</div>
					</div>
				</div>
			</div>

			{/* Radar + Scores */}
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "1fr 1fr",
					gap: 16,
					marginBottom: 16,
				}}
			>
				<div
					style={{
						background: "#111c27",
						borderRadius: 12,
						padding: 20,
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
					}}
				>
					<div
						style={{
							fontSize: 11,
							letterSpacing: 2,
							color: "#34d399",
							fontWeight: 700,
							textTransform: "uppercase",
							marginBottom: 12,
						}}
					>
						Skill Radar
					</div>
					<RadarChart scores={scores} labels={cats} />
				</div>
				<div style={{ background: "#111c27", borderRadius: 12, padding: 20 }}>
					<div
						style={{
							fontSize: 11,
							letterSpacing: 2,
							color: "#34d399",
							fontWeight: 700,
							textTransform: "uppercase",
							marginBottom: 12,
						}}
					>
						Scores
					</div>
					{cats.map((c) => {
						const v = scores[c] || 0;
						return (
							<div
								key={c}
								style={{
									display: "flex",
									alignItems: "center",
									gap: 8,
									marginBottom: 8,
								}}
							>
								<div
									style={{
										width: 90,
										fontSize: 12,
										color: "#8899aa",
										flexShrink: 0,
									}}
								>
									{c}
								</div>
								<div
									style={{
										flex: 1,
										background: "#1e2a38",
										borderRadius: 4,
										height: 8,
									}}
								>
									<div
										style={{
											width: `${v * 20}%`,
											height: 8,
											borderRadius: 4,
											background: ratingColors[v] || "#334",
											transition: "width 0.4s",
										}}
									/>
								</div>
								<div
									style={{
										width: 16,
										fontSize: 12,
										fontWeight: 700,
										color: v ? ratingColors[v] : "#334",
									}}
								>
									{v || "-"}
								</div>
							</div>
						);
					})}
				</div>
			</div>

			{/* Strengths & Improvements */}
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "1fr 1fr",
					gap: 16,
					marginBottom: 16,
				}}
			>
				<div style={{ background: "#111c27", borderRadius: 12, padding: 20 }}>
					<div
						style={{
							fontSize: 11,
							letterSpacing: 2,
							color: "#34d399",
							fontWeight: 700,
							textTransform: "uppercase",
							marginBottom: 12,
						}}
					>
						💪 Strengths
					</div>
					{strengths.length ? (
						strengths.map((c) => (
							<div
								key={c}
								style={{
									display: "flex",
									justifyContent: "space-between",
									marginBottom: 8,
									padding: "6px 10px",
									background: "rgba(52,211,153,0.07)",
									borderRadius: 6,
									borderLeft: "3px solid #34d399",
								}}
							>
								<span style={{ fontSize: 13 }}>{c}</span>
								<span
									style={{ fontSize: 13, fontWeight: 700, color: "#34d399" }}
								>
									{scores[c]}/5
								</span>
							</div>
						))
					) : (
						<div style={{ fontSize: 13, color: "#4a5568" }}>
							None rated 4 or above
						</div>
					)}
				</div>
				<div style={{ background: "#111c27", borderRadius: 12, padding: 20 }}>
					<div
						style={{
							fontSize: 11,
							letterSpacing: 2,
							color: "#f97316",
							fontWeight: 700,
							textTransform: "uppercase",
							marginBottom: 12,
						}}
					>
						📈 Needs Work
					</div>
					{improvements.length ? (
						improvements.map((c) => (
							<div
								key={c}
								style={{
									display: "flex",
									justifyContent: "space-between",
									marginBottom: 8,
									padding: "6px 10px",
									background: "rgba(249,115,22,0.07)",
									borderRadius: 6,
									borderLeft: "3px solid #f97316",
								}}
							>
								<span style={{ fontSize: 13 }}>{c}</span>
								<span
									style={{ fontSize: 13, fontWeight: 700, color: "#f97316" }}
								>
									{scores[c]}/5
								</span>
							</div>
						))
					) : (
						<div style={{ fontSize: 13, color: "#4a5568" }}>
							No areas rated 2 or below
						</div>
					)}
				</div>
			</div>

			{/* Comments */}
			{comments && (
				<div style={{ background: "#111c27", borderRadius: 12, padding: 20 }}>
					<div
						style={{
							fontSize: 11,
							letterSpacing: 2,
							color: "#34d399",
							fontWeight: 700,
							textTransform: "uppercase",
							marginBottom: 8,
						}}
					>
						💬 Coach Notes
					</div>
					<p
						style={{
							fontSize: 14,
							lineHeight: 1.7,
							color: "#cdd9e5",
							margin: 0,
						}}
					>
						{comments}
					</p>
				</div>
			)}

			<div
				style={{
					fontSize: 11,
					color: "#4a5568",
					textAlign: "center",
					marginTop: 20,
				}}
			>
				Rating Guide: 1 = Poor · 2 = Needs Dev · 3 = Average · 4 = Good · 5 =
				Excellent
			</div>
		</div>
	);
}

export default function App() {
	const [name, setName] = useState("");
	const [position, setPosition] = useState("MID");
	const [scores, setScores] = useState<Record<string, number>>({});
	const [comments, setComments] = useState("");
	const [report, setReport] = useState<{
		name: string;
		position: string;
		scores: Record<string, number>;
		comments: string;
		date: string;
	} | null>(null);

	const cats = criteria[position] || [];
	const date = new Date().toLocaleDateString("en-GB", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	});
	const setScore = (cat: string, val: number) =>
		setScores((s) => ({ ...s, [cat]: val }));
	const filledCount = cats.filter((c) => scores[c] > 0).length;

	const generate = () => {
		if (!name.trim()) return alert("Please enter player name.");
		setReport({ name, position, scores, comments, date });
	};

	return (
		<>
			<link
				href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@700;800&display=swap"
				rel="stylesheet"
			/>
			<div
				style={{
					minHeight: "100vh",
					background: "#0b1521",
					display: "flex",
					justifyContent: "center",
					padding: "32px 16px",
				}}
			>
				<div style={{ width: "100%", maxWidth: 640 }}>
					{/* Logo */}
					<div style={{ textAlign: "center", marginBottom: 28 }}>
						<div
							style={{
								fontSize: 11,
								letterSpacing: 4,
								color: "#34d399",
								fontWeight: 700,
								textTransform: "uppercase",
								marginBottom: 4,
							}}
						>
							⚽ Scout Pro
						</div>
						<div
							style={{
								fontSize: 26,
								fontFamily: "'Barlow Condensed', sans-serif",
								fontWeight: 800,
								color: "#fff",
								letterSpacing: 1,
							}}
						>
							Player Evaluation
						</div>
					</div>

					{report ? (
						<Report {...report} onBack={() => setReport(null)} />
					) : (
						<div
							style={{ background: "#111c27", borderRadius: 16, padding: 28 }}
						>
							{/* Name */}
							<div style={{ marginBottom: 20 }}>
								<label
									style={{
										fontSize: 11,
										letterSpacing: 2,
										color: "#34d399",
										fontWeight: 700,
										textTransform: "uppercase",
										display: "block",
										marginBottom: 8,
									}}
								>
									Player Name
								</label>
								<input
									value={name}
									onChange={(e) => setName(e.target.value)}
									placeholder="e.g. Marcus Rashford"
									style={{
										width: "100%",
										padding: "12px 16px",
										background: "#0b1521",
										border: "1px solid #243040",
										borderRadius: 8,
										color: "#fff",
										fontSize: 15,
										fontFamily: "'Barlow', sans-serif",
										outline: "none",
										boxSizing: "border-box",
									}}
								/>
							</div>

							{/* Position */}
							<div style={{ marginBottom: 24 }}>
								<label
									style={{
										fontSize: 11,
										letterSpacing: 2,
										color: "#34d399",
										fontWeight: 700,
										textTransform: "uppercase",
										display: "block",
										marginBottom: 8,
									}}
								>
									Position
								</label>
								<div style={{ display: "flex", gap: 10 }}>
									{positions.map((p) => (
										<button
											key={p}
											onClick={() => {
												setPosition(p);
												setScores({});
											}}
											style={{
												flex: 1,
												padding: "10px 0",
												borderRadius: 8,
												border: "2px solid",
												borderColor: position === p ? "#34d399" : "#243040",
												background:
													position === p
														? "rgba(52,211,153,0.12)"
														: "transparent",
												color: position === p ? "#34d399" : "#8899aa",
												fontWeight: 700,
												fontSize: 14,
												cursor: "pointer",
												fontFamily: "inherit",
												transition: "all 0.15s",
											}}
										>
											{p}
										</button>
									))}
								</div>
							</div>

							{/* Criteria */}
							<div style={{ marginBottom: 20 }}>
								<div
									style={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
										marginBottom: 12,
									}}
								>
									<label
										style={{
											fontSize: 11,
											letterSpacing: 2,
											color: "#34d399",
											fontWeight: 700,
											textTransform: "uppercase",
										}}
									>
										Skills — {position}
									</label>
									<span style={{ fontSize: 12, color: "#4a5568" }}>
										{filledCount}/{cats.length} rated
									</span>
								</div>
								<div
									style={{
										background: "#0b1521",
										borderRadius: 10,
										padding: "4px 16px",
									}}
								>
									{cats.map((c) => (
										<ScoreRow
											key={c}
											label={c}
											value={scores[c] || 0}
											onChange={(v) => setScore(c, v)}
										/>
									))}
								</div>
							</div>

							{/* Comments */}
							<div style={{ marginBottom: 24 }}>
								<label
									style={{
										fontSize: 11,
										letterSpacing: 2,
										color: "#34d399",
										fontWeight: 700,
										textTransform: "uppercase",
										display: "block",
										marginBottom: 8,
									}}
								>
									Coach Comments
								</label>
								<textarea
									value={comments}
									onChange={(e) => setComments(e.target.value)}
									placeholder="Add notes about the player's performance, attitude, potential..."
									rows={3}
									style={{
										width: "100%",
										padding: "12px 16px",
										background: "#0b1521",
										border: "1px solid #243040",
										borderRadius: 8,
										color: "#cdd9e5",
										fontSize: 14,
										fontFamily: "'Barlow', sans-serif",
										outline: "none",
										resize: "vertical",
										boxSizing: "border-box",
										lineHeight: 1.6,
									}}
								/>
							</div>

							<button
								onClick={generate}
								style={{
									width: "100%",
									padding: "14px 0",
									borderRadius: 10,
									border: "none",
									background: "linear-gradient(135deg, #059669, #34d399)",
									color: "#fff",
									fontSize: 16,
									fontWeight: 700,
									fontFamily: "'Barlow Condensed', sans-serif",
									letterSpacing: 2,
									textTransform: "uppercase",
									cursor: "pointer",
									boxShadow: "0 4px 20px rgba(52,211,153,0.3)",
									transition: "opacity 0.15s",
								}}
							>
								Generate Report →
							</button>

							<div
								style={{
									textAlign: "center",
									marginTop: 14,
									fontSize: 11,
									color: "#4a5568",
								}}
							>
								1 = Poor · 2 = Needs Dev · 3 = Average · 4 = Good · 5 =
								Excellent
							</div>
						</div>
					)}
				</div>
			</div>
		</>
	);
}
