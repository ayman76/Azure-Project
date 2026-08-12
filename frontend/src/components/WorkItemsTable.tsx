import type { WorkItem } from "../types/dashboard";

export default function WorkItemsTable({ workItems }: { workItems: WorkItem[] }) {
  if (workItems.length === 0) {
    return <p className="muted">No work items match the current filters.</p>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Title</th>
          <th>Type</th>
          <th>State</th>
          <th>Assigned To</th>
          <th>Story Points</th>
          <th>Tags</th>
        </tr>
      </thead>
      <tbody>
        {workItems.map((item) => (
          <tr key={item.id}>
            <td>{item.id}</td>
            <td>{item.title}</td>
            <td>{item.workItemType}</td>
            <td>{item.state}</td>
            <td>{item.assignedTo ?? "Unassigned"}</td>
            <td>{item.storyPoints ?? "—"}</td>
            <td>
              {item.tags.map((tag) => (
                <span className="tag-pill" key={tag}>
                  {tag}
                </span>
              ))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
