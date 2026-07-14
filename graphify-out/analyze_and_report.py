import sys
import json
from pathlib import Path
from graphify.build import build_from_json
from graphify.cluster import cluster, score_all
from graphify.analyze import god_nodes, surprising_connections, suggest_questions
from graphify.report import generate
from graphify.export import to_json

def main():
    extract_path = Path('graphify-out/.graphify_extract.json')
    detect_path = Path('graphify-out/.graphify_detect.json')
    
    if not extract_path.exists():
        print(f"Error: {extract_path} does not exist!")
        sys.exit(1)
    if not detect_path.exists():
        print(f"Error: {detect_path} does not exist!")
        sys.exit(1)

    extraction = json.loads(extract_path.read_text(encoding="utf-8"))
    detection  = json.loads(detect_path.read_text(encoding="utf-8"))

    # Build Graph (default undirected since --directed was not passed)
    G = build_from_json(extraction)
    
    if G.number_of_nodes() == 0:
        print('ERROR: Graph is empty - extraction produced no nodes.')
        print('Possible causes: all files were skipped, binary-only corpus, or extraction failed.')
        sys.exit(1)
        
    communities = cluster(G)
    cohesion = score_all(G, communities)
    tokens = {
        'input': extraction.get('input_tokens', 0), 
        'output': extraction.get('output_tokens', 0)
    }
    gods = god_nodes(G)
    surprises = surprising_connections(G, communities)
    labels = {cid: f'Community {cid}' for cid in communities}
    
    # Suggest questions
    questions = suggest_questions(G, communities, labels)

    # Generate and save report
    report = generate(G, communities, cohesion, labels, gods, surprises, detection, tokens, '.', suggested_questions=questions)
    Path('graphify-out/GRAPH_REPORT.md').write_text(report, encoding="utf-8")
    
    # Export graph
    to_json(G, communities, 'graphify-out/graph.json')

    # Save analysis results
    analysis = {
        'communities': {str(k): v for k, v in communities.items()},
        'cohesion': {str(k): v for k, v in cohesion.items()},
        'gods': gods,
        'surprises': surprises,
        'questions': questions,
    }
    Path('graphify-out/.graphify_analysis.json').write_text(json.dumps(analysis, indent=2), encoding="utf-8")
    
    print(f'Graph: {G.number_of_nodes()} nodes, {G.number_of_edges()} edges, {len(communities)} communities')

if __name__ == '__main__':
    main()
