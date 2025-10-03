import { remark } from "remark";
import strip from "strip-markdown";
import { visit } from "unist-util-visit";

function cleanReadmes(...raw: Array<string>) {
  return raw.map((file) => cleanReadme(file));
}

function cleanReadme(raw: string) {
  const tree = remark().parse(raw);

  // Remove badges and code blocks
  visit(tree, (node, idx, parent) => {
    if (!idx || !parent) return;

    if (node.type === "image" || node.type === "html" || node.type === "code") {
      parent.children.splice(idx, 1);
    }
  });

  const text = remark().use(strip).stringify(tree);

  // Remove empty lines and truncate
  return text.slice(0, 12000);
}

export default cleanReadmes;
